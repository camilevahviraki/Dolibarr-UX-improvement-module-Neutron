<?php
/**
 * \file       htdocs/custom/neutron/scripts/build-zip.php
 * \brief      Builds module_neutron-<version>.zip with only the files needed in production.
 *
 * Usage: php scripts/build-zip.php [output folder]   (default: dist/)
 */

if (PHP_SAPI !== 'cli') {
	exit("Run this script from the command line.\n");
}
if (!class_exists('ZipArchive')) {
	fwrite(STDERR, "The PHP zip extension is required.\n");
	exit(1);
}

$root = dirname(__DIR__);
$name = 'neutron';

// Paths relative to the module, a trailing slash means a folder
$excluded = array(
	'.git/', '.github/', '.gitignore', '.gitattributes', '.editorconfig',
	'dist/', 'scripts/', 'docs/', 'CONTRIBUTING.md',
);
$excludedNames = array('.DS_Store', 'Thumbs.db');
$excludedExtensions = array('zip', 'log', 'bak', 'orig', 'rej', 'patch');

$version = trim((string) file_get_contents($root.'/VERSION'));
if (!preg_match('/^\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$/', $version)) {
	fwrite(STDERR, "VERSION must hold a version like 1.2.3.\n");
	exit(1);
}
if (strpos((string) file_get_contents($root.'/ChangeLog.md'), '## '.$version) === false) {
	fwrite(STDERR, "ChangeLog.md has no section for ".$version.".\n");
	exit(1);
}

$outDir = isset($argv[1]) ? rtrim($argv[1], '/\\') : $root.'/dist';
if (!is_dir($outDir) && !mkdir($outDir, 0777, true)) {
	fwrite(STDERR, "Cannot create ".$outDir."\n");
	exit(1);
}
$zipPath = $outDir.'/module_'.$name.'-'.$version.'.zip';
if (is_file($zipPath)) {
	unlink($zipPath);
}

$isExcluded = function ($relative) use ($excluded, $excludedNames, $excludedExtensions) {
	foreach ($excluded as $rule) {
		if (substr($rule, -1) === '/') {
			if (strpos($relative.'/', $rule) === 0) {
				return true;
			}
		} elseif ($relative === $rule) {
			return true;
		}
	}
	return in_array(basename($relative), $excludedNames, true)
		|| in_array(strtolower(pathinfo($relative, PATHINFO_EXTENSION)), $excludedExtensions, true);
};

$zip = new ZipArchive();
if ($zip->open($zipPath, ZipArchive::CREATE) !== true) {
	fwrite(STDERR, "Cannot create ".$zipPath."\n");
	exit(1);
}

$count = 0;
$size = 0;
$iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS));
$files = array();
foreach ($iterator as $file) {
	if (!$file->isFile()) {
		continue;
	}
	$relative = str_replace('\\', '/', substr($file->getPathname(), strlen($root) + 1));
	if (!$isExcluded($relative)) {
		$files[] = $relative;
	}
}
sort($files);

foreach ($files as $relative) {
	$zip->addFile($root.'/'.$relative, $name.'/'.$relative);
	$count++;
	$size += filesize($root.'/'.$relative);
}
$zip->close();

echo $zipPath."\n";
echo $count." files, ".round($size / 1024)." KB of sources, zip ".round(filesize($zipPath) / 1024)." KB\n";
