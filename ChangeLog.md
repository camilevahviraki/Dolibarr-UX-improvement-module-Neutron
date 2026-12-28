# Changelog

## Unreleased

- A single field is edited in place: the pencil, save and cancel no longer load the whole page.
- After a reload of the content, the scripts of the page that declare constants run again without error.

## 0.1.0 - 2026-12-18

- Folder structure, module descriptor and theme "neutron" based on md, with the Poppins font.
- Default colors of the theme (lib/neutron.lib.php), replaceable by the constants NEUTRON_COLOR_*.
- Default colors shown on Setup - Display - Theme instead of "Unknown".
- Overrides of md grouped in theme/neutron/md-overrides/, with the same file names as md.
- md-overrides/ now has one folder per md file, split into one file per area.
- index.php files load md-overrides/ and each of its folders.
- All override folders created; full structure and rules in README.md.
- Top bar and user menu styles.
- Left menu styles: full height column, icon bar, current page, hover preview (behaviours need the scripts).
- Left menu scripts, with explicit file names.
- Tab styles.
- Table and list styles.
- Form styles: fields, select lists, checkboxes, radios, widths and date ranges.
- Date, delete and drag images shown (taken from md).
- Date fields: a line calendar icon for the date picker.
- Select lists: same text size, corners and opened list as the modern theme.
- Dropdown menus and column selector styled as in the modern theme.
- Filters above lists: multiple choice lists as high as a field, text centred.
- Form labels: small and bold, as in the modern theme.
- Record cards: card panel, field tables, side by side panels and photo, as in the modern theme.
- Field widths are a share of the screen, the same for every field; tablet and phone layouts for forms.
- Tablets and phones: one row top bar, left menu as a drawer.
- Tablets and phones: the modules of the top bar open in a sheet from the bottom, by a button titled "Modules".
- The texts of the menu scripts are translated through the language files.
- Short README with the license, details in docs/, and a contribution guide.
- Screenshots of the computer, tablet and phone views.
- Lists: the page no longer scrolls sideways; the bar above a list wraps on tablets and phones.
- Styles are in .css files, each loaded by a .css.php of the same name.
- Page and section titles: no capitals, larger page titles.
- Tablets and phones: the current tab, and a button that opens all tabs from the bottom.
- Phones: setup pages fit the screen, and the name of the current tab is shown in full.
- Buttons: actions, cancel, delete, refused and title buttons.
- The theme loads when the module is a link or is stored outside the Dolibarr folder.
- Badges and statuses: rounded labels.
- Popups: tooltips with a pointer to their element, notifications, message boxes and dialogs.
- Select lists: the blank choice reads "Nothing selected".
- File fields: bordered, with a styled choose button; on phones the upload button goes under the field.
- Colors: one primary blue, a darker top bar with soft white texts, and a purple help block.
- Home page cards: a full height colored strip with the create link; the cards take six colors in turn.
- Widgets and charts find the variables of the theme: the home page no longer fails on "Tickets by type".
- Home page cards: titles without capitals, smaller links and darker colors.
- Login page: a dark band behind a centered card, with labelled fields and a visible show password button.
- Left menu closed to icons: hovering a section shows its entries as a tree in a panel beside the bar, under a bold gray title.
- Left menu labels stay on one line: a label wider than the menu fades out and shows a tooltip on hover.
- Top bar on computers: icon and label of each module on one line, with arrows and faded ends when they do not all fit; hovering an arrow scrolls the bar.
- Top bar on computers: the current module and the hovered one are a gray tab with rounded top corners, like the selected tab of a browser.
- Left menu: entries under a heading (such as Utilisateurs and Groupes) are indented as a tree, in the open menu and in the panel of the icon bar.
- Required fields: found by their label class or their required attribute, marked with a red asterisk, and a legend above the form.
- On/off switches that are links (modules, models): done in the background, then the item, the counters and the top menu are redrawn; the switch turns into a spinner meanwhile; a message tells when the change fails.
- Lists: searches are sent by the address (no resubmit question on refresh), the filters stay in the address, and searching, sorting, paging and clearing filters reload only the list; back and forward work.
- Forms (create, edit, confirmations) are sent in the background: the page of the server replaces the content with its messages and errors, a file sent by the server is saved, and a failure shows a message.
- The theme is active as soon as the module is enabled, listed once with the other themes; disabling the module brings back the previous theme.
- Dark mode: the colors of the theme have a dark version, used with the Dolibarr setting for dark mode; select lists, calendar, editor toolbar, tabs and tags follow it.
- The display settings (theme, dark mode, colors) are saved with a full page load, so the change shows at once.
- Closed left menu: the title of the hover panel ends with a chevron when the section has entries.
- The stylesheet is kept in the browser cache like the one of md.
