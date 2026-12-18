/**
 * \file       htdocs/custom/neutron/js/menu/rail-flyout.js
 * \brief      Left menu closed to icons: hovering a section with entries shows them beside the bar.
 */
(function () {
	'use strict';

	var N = window.Neutron;
	if (!N || !N.active) {
		return;
	}

	var DELAY = 200;
	var MARGIN = 8;

	function entriesOf(title) {
		var links = [];
		for (var n = title.nextElementSibling; n && !n.classList.contains('menu_titre'); n = n.nextElementSibling) {
			if (n.classList.contains('menu_contenu')) {
				var source = n.querySelector('a[href]');
				var spaces = (n.textContent.match(/^[\s\u00a0]*/)[0].match(/\u00a0/g) || []).length;
				links.push({
					text: N.text(n),
					href: source && source.getAttribute('href'),
					current: n.classList.contains('n-current'),
					depth: n.dataset.nLevel !== undefined ? Number(n.dataset.nLevel) : Math.floor(spaces / 3)
				});
			}
		}
		return links;
	}

	function canShow() {
		var body = document.body;
		return N.desktop.matches && body.classList.contains(N.CLOSED) && !body.classList.contains(N.PEEK);
	}

	function build(title, link) {
		var panel = document.createElement('div');
		panel.className = 'n-rail-flyout';
		var card = document.createElement('div');
		card.className = 'n-flyout-card';
		panel.appendChild(card);

		var head = document.createElement(link.getAttribute('href') ? 'a' : 'div');
		head.className = 'n-flyout-title';
		var name = document.createElement('span');
		name.className = 'n-flyout-name';
		name.textContent = N.text(link);
		head.appendChild(name);
		if (link.getAttribute('href')) {
			head.href = link.getAttribute('href');
		}
		card.appendChild(head);

		var entries = entriesOf(title);
		if (entries.length) {
			var chevron = document.createElement('span');
			chevron.className = 'fas fa-chevron-down n-flyout-chev';
			chevron.setAttribute('aria-hidden', 'true');
			head.appendChild(chevron);
		}

		entries.forEach(function (entry) {
			var item = document.createElement(entry.href ? 'a' : 'span');
			item.className = (entry.href ? 'n-flyout-link' : 'n-flyout-group') + (entry.current ? ' n-current' : '');
			item.style.setProperty('--n-depth', entry.depth);
			item.textContent = entry.text;
			if (entry.href) {
				item.href = entry.href;
			}
			card.appendChild(item);
		});
		return panel;
	}

	function setup(menu) {
		var panel = null;
		var owner = null;
		var timer = null;

		function stay() {
			window.clearTimeout(timer);
		}

		function hide() {
			stay();
			if (panel) {
				panel.remove();
				panel = owner = null;
			}
		}

		function later() {
			stay();
			timer = window.setTimeout(hide, DELAY);
		}

		function show(ev) {
			var link = ev.target.closest('.menu_titre .vmenu');
			if (!link || !canShow()) {
				return;
			}
			stay();
			if (link === owner) {
				return;
			}
			hide();
			var title = link.closest('.menu_titre');
			panel = build(title, link);
			owner = link;
			var box = link.getBoundingClientRect();
			panel.style.left = menu.getBoundingClientRect().right + 'px';
			panel.style.top = box.top + 'px';
			document.body.appendChild(panel);
			if (N.markClipped) {
				N.markClipped(panel);
			}
			panel.firstChild.style.maxHeight = (window.innerHeight - 2 * MARGIN) + 'px';
			var over = panel.getBoundingClientRect().bottom - (window.innerHeight - MARGIN);
			if (over > 0) {
				panel.style.top = Math.max(MARGIN, box.top - over) + 'px';
			}
			panel.addEventListener('mouseenter', stay);
			panel.addEventListener('mouseleave', later);
		}

		menu.addEventListener('mouseover', show);
		menu.addEventListener('focusin', show);
		menu.addEventListener('mouseout', function (ev) {
			if (owner && !ev.relatedTarget || owner && !owner.contains(ev.relatedTarget)) {
				later();
			}
		});
		menu.addEventListener('scroll', hide);
		document.addEventListener('click', hide, true);
		document.addEventListener('keydown', function (ev) {
			if (ev.key === 'Escape') {
				hide();
			}
		});
		N.desktop.addEventListener('change', hide);
	}

	N.ready(function () {
		var menu = document.querySelector('.side-nav');
		if (menu) {
			setup(menu);
		}
	});
})();
