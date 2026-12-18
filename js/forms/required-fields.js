/* Copyright (C) 2026 Dolibarr contributors
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 3 of the License, or
 * (at your option) any later version.
 */

/**
 * \file       htdocs/custom/neutron/js/forms/required-fields.js
 * \brief      Finds the required fields of a form, labels them for the style sheet, and adds a legend.
 */
(function () {
	'use strict';

	var N = window.Neutron;
	if (!N || !N.active) {
		return;
	}

	var CONTROLS = 'input[required], select[required], textarea[required], [aria-required="true"]';

	// Dolibarr marks most required fields with the class fieldrequired; the others only carry the attribute
	function labelOf(control) {
		if (control.id) {
			var label = document.querySelector('label[for="' + control.id.replace(/"/g, '\\"') + '"]');
			if (label) {
				return label;
			}
		}
		var cell = control.closest('td');
		var row = cell && cell.parentElement;
		var first = row && row.firstElementChild;
		return first && first !== cell && first.tagName === 'TD' ? first : null;
	}

	function mark(root) {
		root.querySelectorAll(CONTROLS).forEach(function (control) {
			if (control.type === 'hidden' || control.disabled) {
				return;
			}
			var label = labelOf(control);
			if (label && !label.querySelector('.fieldrequired')) {
				label.classList.add('fieldrequired');
			}
		});
	}

	function addLegend(form) {
		if (form.querySelector('.n-required-legend') || !form.querySelector('.fieldrequired')) {
			return;
		}
		if (!form.querySelector('input:not([type=hidden]):not([type=submit]), select, textarea')) {
			return;
		}
		var table = form.querySelector('table.border');
		if (!table) {
			return;
		}
		var legend = document.createElement('div');
		legend.className = 'n-required-legend';
		table.parentNode.insertBefore(legend, table);
	}

	N.ready(function () {
		if (document.body.classList.contains('bodylogin')) {
			return;
		}
		mark(document);
		document.querySelectorAll('form').forEach(addLegend);
	});
})();
