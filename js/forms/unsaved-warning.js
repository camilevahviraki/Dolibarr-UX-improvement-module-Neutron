/* Copyright (C) 2026 Dolibarr contributors
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 3 of the License, or
 * (at your option) any later version.
 */

/**
 * \file       htdocs/custom/neutron/js/forms/unsaved-warning.js
 * \brief      Asks before leaving the page when a form of the content area was changed and not sent.
 */
(function () {
	'use strict';

	var N = window.Neutron;
	if (!N || !N.active) {
		return;
	}

	// The filters of a list are not data to save
	var WATCHED = '#id-right form[method="post" i]:not(#searchFormList)';
	var IGNORED_TYPES = /^(hidden|submit|button|reset|image)$/;

	// Values of each form before the user first touched it
	var initialValues = new Map();
	var sent = new WeakSet();

	function valuesOf(form) {
		return JSON.stringify(Array.prototype.filter.call(form.elements, function (field) {
			return field.name && !IGNORED_TYPES.test(field.type);
		}).map(function (field) {
			if (field.type === 'checkbox' || field.type === 'radio') {
				return [field.name, field.checked];
			}
			if (field.multiple && field.options) {
				return [field.name, Array.prototype.map.call(field.selectedOptions, function (option) {
					return option.value;
				})];
			}
			return [field.name, field.value];
		}));
	}

	function editorChanged(form) {
		var editors = window.CKEDITOR ? window.CKEDITOR.instances : {};
		return Object.keys(editors).some(function (name) {
			return form.contains(editors[name].element.$) && editors[name].checkDirty();
		});
	}

	function hasUnsavedChanges() {
		var changed = false;
		initialValues.forEach(function (values, form) {
			if (!form.isConnected) {
				initialValues.delete(form);
			} else if (!sent.has(form) && (valuesOf(form) !== values || editorChanged(form))) {
				changed = true;
			}
		});
		return changed;
	}

	function remember(event) {
		var form = event.target.closest && event.target.closest(WATCHED);
		if (!form) {
			return;
		}
		sent.delete(form);
		if (!initialValues.has(form)) {
			initialValues.set(form, valuesOf(form));
		}
	}

	N.ready(function () {
		// Before the change happens; select lists and date pickers start by one of these inside the form
		['focusin', 'pointerdown', 'keydown'].forEach(function (type) {
			document.addEventListener(type, remember, true);
		});

		document.addEventListener('submit', function (event) {
			sent.add(event.target);
		}, true);

		// form.submit() called by a script does not fire the submit event
		var submit = HTMLFormElement.prototype.submit;
		HTMLFormElement.prototype.submit = function () {
			sent.add(this);
			submit.call(this);
		};

		window.addEventListener('beforeunload', function (event) {
			if (hasUnsavedChanges()) {
				event.preventDefault();
				event.returnValue = '';
			}
		});
	});
})();
