/* Copyright (C) 2026 Dolibarr contributors
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 3 of the License, or
 * (at your option) any later version.
 */

/**
 * \file       htdocs/custom/neutron/js/switches/background-switch.js
 * \brief      On/off switches that are links: runs the action in the background, then redraws the item and the top menu.
 */
(function () {
	'use strict';

	var N = window.Neutron;
	if (!N || !N.active || !window.fetch || !window.DOMParser) {
		return;
	}

	var BUSY = 'n-switching';
	var ITEM = 'tr, .box-flex-item';
	var DIRECT = /[?&]action=(set|reset|activate|disable|enable|del|set_\w+|del_\w+)(&|$)/;

	function isSwitch(a) {
		return !!a.querySelector('[class*="fa-toggle"]') && DIRECT.test(a.getAttribute('href') || '');
	}

	function position(item) {
		return Array.prototype.indexOf.call(document.querySelectorAll(ITEM), item);
	}

	// The icon of the switch turns into a spinner, in the same place and box
	function showSpinner(a) {
		var turningOn = !!a.querySelector('.fa-toggle-off');
		var icon = a.querySelector('[class*="fa-toggle"]');
		var saved = { className: icon.className, title: icon.title, style: icon.getAttribute('style') };
		icon.style.width = icon.getBoundingClientRect().width + 'px';
		icon.className = 'fas fa-circle-notch fa-spin n-switch-spinner';
		icon.setAttribute('role', 'status');
		icon.title = turningOn ? N.t('switchingOn', 'Switching on...') : N.t('switchingOff', 'Switching off...');
		return function () {
			icon.className = saved.className;
			icon.title = saved.title;
			icon.removeAttribute('role');
			if (saved.style === null) {
				icon.removeAttribute('style');
			} else {
				icon.setAttribute('style', saved.style);
			}
		};
	}

	function fail() {
		var message = N.t('switchFailed', 'The change could not be done.');
		if (window.jQuery && window.jQuery.jnotify) {
			window.jQuery.jnotify(message, 'error', 5000);
		}
	}

	// The messages of the action are written by the server in scripts of the returned page
	function showMessages(doc) {
		Array.prototype.forEach.call(doc.querySelectorAll('script:not([src])'), function (old) {
			if (old.textContent.indexOf('jnotify') === -1) {
				return;
			}
			var script = document.createElement('script');
			script.textContent = old.textContent;
			document.body.appendChild(script);
			script.remove();
		});
	}

	// The same list element is kept: the other scripts hold it
	function syncTopMenu(doc) {
		var list = document.querySelector('#id-top ul.tmenu');
		var fresh = doc.querySelector('#id-top ul.tmenu');
		if (!list || !fresh) {
			return;
		}
		var wanted = Array.prototype.filter.call(fresh.children, function (li) {
			return li.id && !li.classList.contains('menuhider');
		});
		var ids = wanted.map(function (li) { return li.id; });
		Array.prototype.slice.call(list.children).forEach(function (li) {
			if (li.id && ids.indexOf(li.id) === -1 && !li.classList.contains('menuhider')) {
				li.remove();
			}
		});
		var previous = null;
		wanted.forEach(function (li) {
			var existing = document.getElementById(li.id);
			if (!existing) {
				existing = document.importNode(li, true);
				if (previous) {
					previous.after(existing);
				} else {
					list.prepend(existing);
				}
			}
			previous = existing;
		});
	}

	// Counters of the tabs, like the number of modules enabled
	function syncCounters(doc) {
		var fresh = doc.querySelectorAll('div.tabs .badge');
		Array.prototype.forEach.call(document.querySelectorAll('div.tabs .badge'), function (badge, i) {
			if (fresh[i]) {
				badge.textContent = fresh[i].textContent;
			}
		});
	}

	function redraw(item, doc) {
		var index = position(item);
		var fresh = doc.querySelectorAll(ITEM)[index];
		if (!fresh || fresh.tagName !== item.tagName) {
			return false;
		}
		item.replaceWith(document.importNode(fresh, true));
		return true;
	}

	function run(a) {
		var item = a.closest(ITEM);
		if (!item) {
			return false;
		}
		item.classList.add(BUSY);
		item.setAttribute('aria-busy', 'true');
		var restore = showSpinner(a);
		fetch(a.href, { credentials: 'same-origin' }).then(function (response) {
			if (!response.ok) {
				throw new Error(response.status);
			}
			return response.text();
		}).then(function (html) {
			var doc = new DOMParser().parseFromString(html, 'text/html');
			if (!redraw(item, doc)) {
				throw new Error('item');
			}
			syncTopMenu(doc);
			syncCounters(doc);
			showMessages(doc);
			document.dispatchEvent(new CustomEvent('neutron:switched'));
		}).catch(function () {
			restore();
			item.classList.remove(BUSY);
			item.removeAttribute('aria-busy');
			a.setAttribute('data-alreadyclicked', '0');
			fail();
		});
		return true;
	}

	N.ready(function () {
		document.addEventListener('click', function (ev) {
			var a = ev.target.closest('a[href]');
			// A link that asks a question first is let through: its page or dialog comes back here
			if (!a || ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || a.target || !isSwitch(a)) {
				return;
			}
			if (a.closest('.' + BUSY)) {
				ev.preventDefault();
				return;
			}
			if (run(a)) {
				ev.preventDefault();
			}
		});
	});
})();
