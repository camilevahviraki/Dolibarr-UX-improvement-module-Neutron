/* Copyright (C) 2026 Dolibarr contributors
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 3 of the License, or
 * (at your option) any later version.
 */

/**
 * \file       htdocs/custom/neutron/js/forms/field-edit.js
 * \brief      Opens the edit form of one field (the pencil) without loading the page again.
 *             Saving and cancelling are sent by form-submit.js.
 */
(function () {
	'use strict';

	var N = window.Neutron;
	if (!N || !N.active || !N.reloadContent) {
		return;
	}

	// Lines of documents are not fields: they keep the normal page load
	var PENCIL = '#id-right a.editfielda[href]';
	var LINES = '#tablelines';

	function opensFieldHere(link) {
		var url = new URL(link.href, window.location.href);
		return url.origin === window.location.origin && url.pathname === window.location.pathname
			&& /^edit/.test(url.searchParams.get('action') || '') && !link.target && !link.closest(LINES);
	}

	function prepareEditForm(event) {
		var forms = event.detail.content.querySelectorAll('form');
		Array.prototype.forEach.call(forms, function (form) {
			var action = form.querySelector('input[name="action"]');
			// Not every field form has a cancel button: they are known by their action
			if (!action || !/^(set|update)/.test(action.value)) {
				return;
			}
			// The address stays the one of the record after saving: the form address may lack its id
			form.setAttribute('data-n-same-address', '');
			var field = form.querySelector('input:not([type="hidden"]):not([type="submit"]), select, textarea');
			if (field) {
				field.focus({ preventScroll: true });
			}
		});
	}

	N.ready(function () {
		if (!N.hasReloadableContent()) {
			return;
		}
		document.addEventListener('click', function (event) {
			var link = event.target.closest(PENCIL);
			if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || !opensFieldHere(link)) {
				return;
			}
			event.preventDefault();
			document.addEventListener('neutron:content-reloaded', prepareEditForm, { once: true });
			N.reloadContent(link.href, { addToHistory: false });
		});
	});
})();
