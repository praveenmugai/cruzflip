/**
 * CruzFlip Thumbnail Drawer.
 */
(function (window, document) {

	'use strict';

	/**
	 * Thumbnail manager.
	 *
	 * @param {HTMLElement} viewer Viewer element.
	 * @param {object} engine PDF engine.
	 */
	function CFThumbnails(viewer, engine) {

		this.viewer = viewer;
		this.engine = engine;

		this.drawer =
			viewer.querySelector(
				'.cf-thumbnails'
			);

		this.list =
			viewer.querySelector(
				'.cf-thumbnails__list'
			);

		this.closeButton =
			viewer.querySelector(
				'[data-cf-thumbnail-close]'
			);

		this.backdrop =
			viewer.querySelector(
				'.cf-thumbnails__backdrop'
			);

		this.items = {};

		this.observer = null;

		this.renderQueue = new Set();

		this.bindEvents();

		this.build();
	}

	/**
	 * Bind events.
	 */
	CFThumbnails.prototype.bindEvents =
		function () {

			if (this.closeButton) {

				this.closeButton.addEventListener(
					'click',
					() => {
						this.close();
					}
				);
			}

			if (this.backdrop) {

				this.backdrop.addEventListener(
					'click',
					() => {
						this.close();
					}
				);
			}

			this.viewer.addEventListener(
				'cruzflip:pagechange',
				(event) => {

					const page =
						event.detail.page;

					this.setActive(
						page
					);
				}
			);

			/*
			 * Escape closes the drawer.
			 */
			document.addEventListener(
				'keydown',
				(event) => {

					if (
						event.key === 'Escape' &&
						this.isOpen()
					) {

						/*
						 * Don't interfere with
						 * browser fullscreen.
						 */
						if (
							document.fullscreenElement
						) {
							return;
						}

						this.close();
					}
				}
			);
		};

	/**
	 * Build thumbnail items.
	 */
	CFThumbnails.prototype.build =
		function () {

			const pdf =
				this.engine.getPDF();

			if (!pdf || !this.list) {
				return;
			}

			this.list.innerHTML = '';

			this.items = {};

			for (
				let page = 1;
				page <= pdf.numPages;
				page++
			) {

				const item =
					this.createItem(
						page
					);

				this.list.appendChild(
					item
				);

				this.items[page] =
					item;
			}

			this.setupObserver();

			this.setActive(
				this.engine.getCurrentPage()
			);
		};

	/**
	 * Create a thumbnail item.
	 *
	 * @param {number} pageNumber Page number.
	 * @returns {HTMLElement}
	 */
	CFThumbnails.prototype.createItem =
		function (pageNumber) {

			const item =
				document.createElement(
					'button'
				);

			item.type = 'button';

			item.className =
				'cf-thumbnail';

			item.dataset.page =
				pageNumber;

			item.setAttribute(
				'aria-label',
				'Go to page ' +
				pageNumber
			);

			const preview =
				document.createElement(
					'span'
				);

			preview.className =
				'cf-thumbnail__preview';

			preview.dataset.page =
				pageNumber;

			const placeholder =
				document.createElement(
					'span'
				);

			placeholder.className =
				'cf-thumbnail__placeholder';

			placeholder.textContent =
				pageNumber;

			preview.appendChild(
				placeholder
			);

			const label =
				document.createElement(
					'span'
				);

			label.className =
				'cf-thumbnail__label';

			label.textContent =
				pageNumber;

			item.appendChild(
				preview
			);

			item.appendChild(
				label
			);

			item.addEventListener(
				'click',
				() => {

					this.engine.goToPage(
						pageNumber
					);

					/*
					 * Close automatically on mobile.
					 */
					if (
						window.innerWidth <= 767
					) {
						this.close();
					}
				}
			);

			return item;
		};

	/**
	 * Set up lazy rendering.
	 */
	CFThumbnails.prototype.setupObserver =
		function () {

			if (
				typeof IntersectionObserver ===
				'undefined'
			) {

				this.renderAll();

				return;
			}

			this.observer =
				new IntersectionObserver(
					(entries) => {

						entries.forEach(
							(entry) => {

								if (
									!entry.isIntersecting
								) {
									return;
								}

								const preview =
									entry.target;

								const pageNumber =
									parseInt(
										preview.dataset.page,
										10
									);

								this.renderThumbnail(
									pageNumber
								);

								this.observer.unobserve(
									preview
								);
							}
						);
					},
					{
						root:
							this.list,
						rootMargin:
							'300px 0px',
						threshold:
							0.01
					}
				);

			this.list
				.querySelectorAll(
					'.cf-thumbnail__preview'
				)
				.forEach(
					(preview) => {

						this.observer.observe(
							preview
						);
					}
				);
		};

	/**
	 * Render all thumbnails.
	 */
	CFThumbnails.prototype.renderAll =
		function () {

			const pdf =
				this.engine.getPDF();

			if (!pdf) {
				return;
			}

			for (
				let page = 1;
				page <= pdf.numPages;
				page++
			) {

				this.renderThumbnail(
					page
				);
			}
		};

	/**
	 * Render a single thumbnail.
	 *
	 * @param {number} pageNumber Page number.
	 */
	CFThumbnails.prototype.renderThumbnail =
		async function (pageNumber) {

			if (
				this.renderQueue.has(
					pageNumber
				)
			) {
				return;
			}

			const item =
				this.items[pageNumber];

			if (!item) {
				return;
			}

			const preview =
				item.querySelector(
					'.cf-thumbnail__preview'
				);

			if (!preview) {
				return;
			}

			/*
			 * Don't render twice.
			 */
			if (
				preview.dataset.rendered ===
				'true'
			) {
				return;
			}

			this.renderQueue.add(
				pageNumber
			);

			try {

				const pdf =
					this.engine.getPDF();

				if (!pdf) {
					return;
				}

				const page =
					await pdf.getPage(
						pageNumber
					);

				const baseViewport =
					page.getViewport({
						scale: 1
					});

				/*
				 * Keep thumbnails small.
				 */
				const targetWidth = 130;

				const scale =
					targetWidth /
					baseViewport.width;

				const viewport =
					page.getViewport({
						scale: scale
					});

				const canvas =
					document.createElement(
						'canvas'
					);

				const ratio =
					Math.min(
						window.devicePixelRatio || 1,
						1.5
					);

				canvas.width =
					Math.floor(
						viewport.width *
						ratio
					);

				canvas.height =
					Math.floor(
						viewport.height *
						ratio
					);

				canvas.style.width =
					viewport.width + 'px';

				canvas.style.height =
					viewport.height + 'px';

				canvas.className =
					'cf-thumbnail__canvas';

				const context =
					canvas.getContext(
						'2d',
						{
							alpha: false
						}
					);

				context.setTransform(
					ratio,
					0,
					0,
					ratio,
					0,
					0
				);

				await page.render({
					canvasContext:
						context,
					viewport:
						viewport
				}).promise;

				/*
				 * Replace placeholder.
				 */
				preview.innerHTML = '';

				preview.appendChild(
					canvas
				);

				preview.dataset.rendered =
					'true';

			} catch (error) {

				console.error(
					'CruzFlip thumbnail error:',
					error
				);

			} finally {

				this.renderQueue.delete(
					pageNumber
				);
			}
		};

	/**
	 * Set active thumbnail.
	 *
	 * @param {number} pageNumber Page number.
	 */
	CFThumbnails.prototype.setActive =
		function (pageNumber) {

			Object.keys(
				this.items
			).forEach(
				(page) => {

					const item =
						this.items[page];

					item.classList.toggle(
						'is-active',
						parseInt(
							page,
							10
						) === pageNumber
					);
				}
			);

			const active =
				this.items[pageNumber];

			if (
				active &&
				this.isOpen()
			) {

				active.scrollIntoView({
					behavior: 'smooth',
					block: 'nearest'
				});
			}
		};

	/**
	 * Open drawer.
	 */
	CFThumbnails.prototype.open =
		function () {

			if (!this.drawer) {
				return;
			}

			this.viewer.classList.add(
				'cf-viewer--thumbnails-open'
			);

			this.drawer.setAttribute(
				'aria-hidden',
				'false'
			);
			this.viewer.dispatchEvent(
				new CustomEvent(
					'cruzflip:thumbnailschange'
				)
			);

			/*
			 * Make sure current page
			 * thumbnail is visible.
			 */
			this.setActive(
				this.engine.getCurrentPage()
			);
		};

	/**
	 * Close drawer.
	 */
	CFThumbnails.prototype.close =
		function () {

			if (!this.drawer) {
				return;
			}

			this.viewer.classList.remove(
				'cf-viewer--thumbnails-open'
			);

			this.drawer.setAttribute(
				'aria-hidden',
				'true'
			);

			this.viewer.dispatchEvent(
				new CustomEvent(
					'cruzflip:thumbnailschange'
				)
			);
		};

	/**
	 * Toggle drawer.
	 */
	CFThumbnails.prototype.toggle =
		function () {

			if (this.isOpen()) {

				this.close();

			} else {

				this.open();
			}
		};

	/**
	 * Check drawer state.
	 *
	 * @returns {boolean}
	 */
	CFThumbnails.prototype.isOpen =
		function () {

			return this.viewer.classList.contains(
				'cf-viewer--thumbnails-open'
			);
		};

	window.CruzFlip =
		window.CruzFlip || {};

	window.CruzFlip.CFThumbnails =
		CFThumbnails;

})(window, document);