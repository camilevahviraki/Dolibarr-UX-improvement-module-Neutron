/**
 * \file       htdocs/custom/neutron/js/menu/long-labels.js
 * \brief      Left menu labels stay on one line: a label wider than the menu fades out and shows a tooltip on hover.
 */
(function () {
	'use strict';

	var N = window.Neutron;
	if (!N || !N.active) {
		return;
	}

	var LABELS = '.side-nav div.vmenu :is(.menu_titre, .menu_contenu) :is(a, span):is(.vmenu, .vsmenu), .n-rail-flyout :is(.n-flyout-title, .n-flyout-link, .n-flyout-group)';
	var CLIPPED = 'n-clipped';

	N.markClipped = function (root) {
		Array.prototype.forEach.call((root || document).querySelectorAll(LABELS), function (label) {
			label.classList.toggle(CLIPPED, label.scrollWidth > label.clientWidth + 1);
		});
	};

	function setupTooltip() {
		var tip = null;
		var owner = null;

		function hide() {
			if (tip) {
				tip.remove();
				tip = owner = null;
			}
		}

		document.addEventListener('mouseover', function (ev) {
			var label = ev.target.closest && ev.target.closest('.' + CLIPPED);
			if (!label || label === owner) {
				return;
			}
			hide();
			var box = label.getBoundingClientRect();
			var column = label.closest('.side-nav, .n-flyout-card').getBoundingClientRect();
			owner = label;
			tip = document.createElement('div');
			tip.className = 'n-rail-tip';
			tip.setAttribute('role', 'tooltip');
			tip.textContent = N.text(label);
			tip.style.left = (column.right + 8) + 'px';
			tip.style.top = (box.top + box.height / 2) + 'px';
			document.body.appendChild(tip);
		});
		document.addEventListener('mouseout', function (ev) {
			if (owner && !owner.contains(ev.relatedTarget)) {
				hide();
			}
		});
		document.addEventListener('click', hide, true);
		document.addEventListener('scroll', hide, true);
	}

	N.ready(function () {
		var menu = document.querySelector('.side-nav');
		if (!menu) {
			return;
		}
		var queued = false;

		function update() {
			if (!queued) {
				queued = true;
				window.requestAnimationFrame(function () {
					queued = false;
					N.markClipped(menu);
				});
			}
		}

		update();
		window.addEventListener('resize', update);
		menu.addEventListener('transitionend', update);
		new MutationObserver(update).observe(menu, { childList: true, subtree: true });
		new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['class'] });
		setupTooltip();
	});
})();
