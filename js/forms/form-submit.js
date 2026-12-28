/* Copyright (C) 2026 Dolibarr contributors
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 3 of the License, or
 * (at your option) any later version.
 */

/**
 * \file       htdocs/custom/neutron/js/forms/form-submit.js
 * \brief      Sends the forms of the content area in the background: after a save, the page shown by the server
 *             replaces the content, with its messages and errors.
 */
(function () {
	'use strict';

	var N = window.Neutron;
	if (!N || !N.active || !N.reloadContent) {
		return;
	}

	var CONTENT = '#id-right';
	// Handled by their own script: the list search, and the forms that must leave the page
	var OTHER_SCRIPT = 'form#searchFormList';
	// Display settings change the stylesheet and the menus: the whole page is loaded again
	var DISPLAY_SETTINGS = /\/(admin\/ihm|user\/param_ihm)\.php$/;

	function isSentInBackground(form) {
		if (!form.closest(CONTENT) || form.matches(OTHER_SCRIPT) || form.hasAttribute('data-n-no-ajax')) {
			return false;
		}
		if ((form.method || '').toLowerCase() !== 'post' || form.target) {
			return false;
		}
		var address = new URL(form.getAttribute('action') || window.location.href, window.location.href);
		return address.origin === window.location.origin && !DISPLAY_SETTINGS.test(address.pathname);
	}

	N.ready(function () {
		if (!N.hasReloadableContent()) {
			return;
		}
		document.addEventListener('submit', function (event) {
			var form = event.target;
			// A check of the form that refused it, or another script that took it, comes first
			if (event.defaultPrevented || !form.matches || !isSentInBackground(form)) {
				return;
			}
			event.preventDefault();
			var address = new URL(form.getAttribute('action') || window.location.href, window.location.href);
			var fields = new FormData(form, event.submitter || undefined);
			var stay = form.hasAttribute('data-n-same-address');
			N.reloadContent(address.href, { method: 'POST', body: fields, scrollToTop: !stay, addToHistory: !stay });
		});
	});
})();
