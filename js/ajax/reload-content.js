/* Copyright (C) 2026 Dolibarr contributors
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 3 of the License, or
 * (at your option) any later version.
 */

/**
 * \file       htdocs/custom/neutron/js/ajax/reload-content.js
 * \brief      Loads a page in the background and replaces only the content area of the current page:
 *             Neutron.reloadContent(url). Any unexpected answer falls back to a normal page load.
 */
(function () {
	'use strict';

	var N = window.Neutron;
	if (!N || !N.active || !window.fetch || !window.DOMParser || !window.history.pushState) {
		return;
	}

	var CONTENT_SELECTOR = '#id-right';
	var LOADING_CLASS = 'n-loading';
	var loadsInProgress = 0;

	function contentOf(doc) {
		return doc.querySelector(CONTENT_SELECTOR);
	}

	// The security token changes at each page: every copy of it must follow
	function refreshSecurityTokens(newDoc) {
		var newToken = newDoc.querySelector('input[name="token"]');
		if (newToken) {
			Array.prototype.forEach.call(document.querySelectorAll('input[name="token"]'), function (input) {
				input.value = newToken.value;
			});
		}
		['anti-csrf-newtoken', 'anti-csrf-currenttoken'].forEach(function (name) {
			var newMeta = newDoc.querySelector('meta[name="' + name + '"]');
			var meta = document.querySelector('meta[name="' + name + '"]');
			if (newMeta && meta) {
				meta.content = newMeta.content;
			}
		});
	}

	// Scripts added with importNode do not run: they are recreated
	function runScriptsOf(container) {
		Array.prototype.forEach.call(container.querySelectorAll('script'), function (inertScript) {
			var script = document.createElement('script');
			Array.prototype.forEach.call(inertScript.attributes, function (attribute) {
				script.setAttribute(attribute.name, attribute.value);
			});
			var code = inertScript.textContent;
			// The same script declaring const or let twice on a page is a syntax error: a block keeps them apart
			var isJavaScript = /^(|text\/javascript)$/.test(inertScript.type);
			script.textContent = isJavaScript && /^\s*(const|let|class)\s/m.test(code) ? '{\n' + code + '\n}' : code;
			inertScript.replaceWith(script);
		});
	}

	// The messages of the server (saved, error...) are written in scripts outside of the content area
	function showServerMessages(newDoc) {
		Array.prototype.forEach.call(newDoc.querySelectorAll('body script:not([src])'), function (inertScript) {
			if (inertScript.textContent.indexOf('jnotify') !== -1 && !contentOf(newDoc).contains(inertScript)) {
				var script = document.createElement('script');
				script.textContent = inertScript.textContent;
				document.body.appendChild(script);
				script.remove();
			}
		});
	}

	function replaceContent(newDoc, options) {
		var newContent = contentOf(newDoc);
		var content = contentOf(document);
		if (!newContent || !content) {
			return false;
		}
		content.replaceChildren.apply(content, Array.prototype.map.call(newContent.childNodes, function (node) {
			return document.importNode(node, true);
		}));
		runScriptsOf(content);
		refreshSecurityTokens(newDoc);
		if (newDoc.title) {
			document.title = newDoc.title;
		}
		if (typeof window.initTooltips === 'function') {
			window.initTooltips(content);
		}
		if (options.scrollToTop) {
			window.scrollTo(0, 0);
		}
		document.dispatchEvent(new CustomEvent('neutron:content-reloaded', { detail: { content: content } }));
		return true;
	}

	function endLoading() {
		loadsInProgress--;
		if (!loadsInProgress) {
			contentOf(document).classList.remove(LOADING_CLASS);
			contentOf(document).removeAttribute('aria-busy');
		}
	}

	function isHtml(response) {
		return (response.headers.get('Content-Type') || '').indexOf('text/html') !== -1;
	}

	// A file sent by the server (export, document) is saved as the browser would do
	function saveFile(response, blob) {
		var disposition = response.headers.get('Content-Disposition') || '';
		var named = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
		var link = document.createElement('a');
		link.href = URL.createObjectURL(blob);
		link.download = named ? decodeURIComponent(named[1]) : '';
		document.body.appendChild(link);
		link.click();
		link.remove();
		window.setTimeout(function () {
			URL.revokeObjectURL(link.href);
		}, 1000);
	}

	// The page as the browser would have shown it, for an answer without content area
	function showWholeAnswer(html) {
		document.open();
		document.write(html);
		document.close();
	}

	function showFailure() {
		var message = N.t('actionFailed', 'The action could not be done.');
		if (window.jQuery && window.jQuery.jnotify) {
			window.jQuery.jnotify(message, 'error', 5000);
		}
	}

	N.hasReloadableContent = function () {
		return !!contentOf(document);
	};

	// options: addToHistory (default true), scrollToTop (default false), method and body (as for fetch).
	// A page sent by POST is never sent again by another way: the server already did the action.
	N.reloadContent = function (url, options) {
		options = options || {};
		var content = contentOf(document);
		var method = (options.method || 'GET').toUpperCase();
		var sent = method !== 'GET';
		if (!content) {
			window.location.href = url;
			return;
		}
		loadsInProgress++;
		content.classList.add(LOADING_CLASS);
		content.setAttribute('aria-busy', 'true');
		fetch(url, { credentials: 'same-origin', method: method, body: options.body }).then(function (response) {
			if (new URL(response.url).origin !== window.location.origin) {
				throw new Error('Not a page of this site');
			}
			if (!isHtml(response)) {
				if (!sent) {
					throw new Error('Not a page');
				}
				return response.blob().then(function (blob) {
					saveFile(response, blob);
					return null;
				});
			}
			return response.text().then(function (html) {
				return { url: response.url, html: html, ok: response.ok };
			});
		}).then(function (answer) {
			if (!answer) {
				endLoading();
				return;
			}
			var newDoc = new DOMParser().parseFromString(answer.html, 'text/html');
			if (!answer.ok || !replaceContent(newDoc, options)) {
				if (sent) {
					showWholeAnswer(answer.html);
					return;
				}
				throw new Error('No content area in the answer');
			}
			if (options.addToHistory !== false) {
				window.history.pushState({ neutronContent: true }, '', answer.url);
			}
			showServerMessages(newDoc);
			endLoading();
		}).catch(function () {
			endLoading();
			if (sent) {
				showFailure();
			} else {
				window.location.href = url;
			}
		});
	};

	// Back and forward: the page of the address is loaded the same way
	window.addEventListener('popstate', function (event) {
		if (event.state && event.state.neutronContent) {
			N.reloadContent(window.location.href, { addToHistory: false });
		}
	});
	window.history.replaceState({ neutronContent: true }, '', window.location.href);
})();
