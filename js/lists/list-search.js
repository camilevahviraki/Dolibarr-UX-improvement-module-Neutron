/* Copyright (C) 2026 Dolibarr contributors
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 3 of the License, or
 * (at your option) any later version.
 */

/**
 * \file       htdocs/custom/neutron/js/lists/list-search.js
 * \brief      Searches, filters, sorting and paging of lists: the address holds the filters, and only the list is reloaded.
 */
(function () {
	'use strict';

	var N = window.Neutron;
	if (!N || !N.active || !N.reloadContent) {
		return;
	}

	var LIST_FORM = 'form#searchFormList';
	// Not part of a filter: the token is useless in an address, and the others only drive the page itself
	var NOT_A_FILTER = /^(token|formfilteraction|massaction|confirmmassaction\w*|toselect\[\]|button_(search|removefilter)\w*)$/;

	function isSearchSubmit(form, submitter) {
		if (submitter) {
			return /^button_(search|removefilter)/.test(submitter.name);
		}
		var massAction = form.querySelector('select[name="massaction"]');
		return !massAction || ['', '0', '-1'].indexOf(massAction.value) !== -1;
	}

	function searchAddress(form, submitter) {
		var address = new URL(form.getAttribute('action') || window.location.href, window.location.href);
		var fields = new FormData(form, submitter || undefined);
		var params = new URLSearchParams();
		var cleared = !!submitter && /^button_removefilter/.test(submitter.name);
		fields.forEach(function (value, name) {
			// Clearing the filters: they are not kept in the address
			if (typeof value !== 'string' || NOT_A_FILTER.test(name) || (name === 'action' && value === 'list') || (cleared && /^search_/.test(name))) {
				return;
			}
			if (value !== '') {
				params.append(name, value);
			}
		});
		if (cleared) {
			params.append('button_removefilter', '1');
		}
		// Back to the first page: the server does it when it sees a search button
		if (!submitter || /^button_search/.test(submitter.name)) {
			params.append('button_search', '1');
		}
		address.search = params.toString();
		return address.href;
	}

	function isSameList(link) {
		var url = new URL(link.href, window.location.href);
		return url.origin === window.location.origin && url.pathname === window.location.pathname;
	}

	N.ready(function () {
		if (!document.querySelector(LIST_FORM) || !N.hasReloadableContent()) {
			return;
		}

		document.addEventListener('submit', function (event) {
			var form = event.target;
			if (event.defaultPrevented || !form.matches || !form.matches(LIST_FORM) || form.target || form.querySelector('input[name="optioncss"][value="print"]')) {
				return;
			}
			// The Enter key uses the first button of the form, an invisible one of the mass actions
			var submitter = event.submitter && event.submitter.name === 'confirmmassactioninvisible' ? null : event.submitter;
			if (!isSearchSubmit(form, submitter)) {
				return;
			}
			event.preventDefault();
			N.reloadContent(searchAddress(form, submitter));
		});

		// Sort headers and page arrows of the list
		document.addEventListener('click', function (event) {
			var link = event.target.closest(LIST_FORM + ' table.liste th a[href], div.pagination a[href], .paginationafterarrows a[href]');
			if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || link.target || !isSameList(link) || !document.querySelector(LIST_FORM)) {
				return;
			}
			event.preventDefault();
			N.reloadContent(link.href, { scrollToTop: true });
		});
	});
})();
