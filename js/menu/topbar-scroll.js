/**
 * \file       htdocs/custom/neutron/js/menu/topbar-scroll.js
 * \brief      Top bar on computers: arrows and faded ends when the modules do not all fit.
 */
(function () {
	'use strict';

	var N = window.Neutron;
	if (!N || !N.active) {
		return;
	}

	var SPEED = 7; // pixels per frame while an arrow is hovered

	function createArrow(name, icon, label) {
		var button = document.createElement('button');
		button.type = 'button';
		button.className = 'n-topscroll n-topscroll-' + name;
		button.setAttribute('aria-label', label);
		button.innerHTML = '<span class="fas fa-chevron-' + icon + '" aria-hidden="true"></span>';
		return button;
	}

	function setup(list) {
		var holder = list.parentElement;
		var previous = createArrow('prev', 'left', N.t('topPrevious', 'Show the previous modules'));
		var next = createArrow('next', 'right', N.t('topNext', 'Show the next modules'));
		holder.appendChild(previous);
		holder.appendChild(next);

		function update() {
			var max = list.scrollWidth - list.clientWidth;
			previous.classList.toggle('n-show', N.desktop.matches && list.scrollLeft > 1);
			next.classList.toggle('n-show', N.desktop.matches && list.scrollLeft < max - 1);
		}

		function step(direction) {
			list.scrollBy({ left: direction * list.clientWidth * 0.6, behavior: 'smooth' });
		}

		var running = 0;

		function glide(direction) {
			running = direction;
			window.requestAnimationFrame(function move() {
				var max = list.scrollWidth - list.clientWidth;
				var atEnd = direction < 0 ? list.scrollLeft <= 0 : list.scrollLeft >= max;
				if (running !== direction || atEnd) {
					running = 0;
					return;
				}
				list.scrollLeft += direction * SPEED;
				window.requestAnimationFrame(move);
			});
		}

		function stop() {
			running = 0;
		}

		[[previous, -1], [next, 1]].forEach(function (arrow) {
			arrow[0].addEventListener('click', function () { step(arrow[1]); });
			arrow[0].addEventListener('mouseenter', function () { glide(arrow[1]); });
			arrow[0].addEventListener('mouseleave', stop);
		});
		list.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update);
		if (window.ResizeObserver) {
			new ResizeObserver(update).observe(list);
		}

		list.addEventListener('wheel', function (ev) {
			var max = list.scrollWidth - list.clientWidth;
			if (!N.desktop.matches || max <= 0 || ev.shiftKey || Math.abs(ev.deltaY) <= Math.abs(ev.deltaX)) {
				return;
			}
			ev.preventDefault();
			list.scrollLeft += ev.deltaY;
		}, { passive: false });

		var current = list.querySelector('li.tmenusel');
		if (current && N.desktop.matches) {
			var box = current.getBoundingClientRect();
			var view = list.getBoundingClientRect();
			if (box.right > view.right || box.left < view.left) {
				list.scrollLeft += box.left - view.left - (view.width - box.width) / 2;
			}
		}
		update();
	}

	N.ready(function () {
		var list = document.querySelector('#id-top ul.tmenu');
		if (list) {
			setup(list);
		}
	});
})();
