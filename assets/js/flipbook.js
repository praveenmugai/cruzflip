/**
 * CruzFlip Flipbook Foundation.
 *
 * This module is intentionally separate from the
 * existing document viewer.
 */
(function (window, document) {

	'use strict';

	/**
	 * CruzFlip Flipbook.
	 *
	 * @param {HTMLElement} viewer Viewer element.
	 * @param {object} engine PDF engine.
	 */
	function CFFlipbook(viewer, engine) {

		this.viewer = viewer;
		this.engine = engine;

		this.pdf = null;

		this.currentPage = 1;

		this.totalPages = 0;

		this.isMobile = false;

		this.container = null;

		this.leftPage = null;

		this.rightPage = null;

		this.boundResize = null;

		this.initialized = false;
	}

	/**
	 * Initialise flipbook.
	 */
	CFFlipbook.prototype.init =
		async function () {

			if (this.initialized) {
				return;
			}

			this.pdf =
				this.engine.getPDF();

			if (!this.pdf) {

				throw new Error(
					'CruzFlip: PDF is not loaded.'
				);
			}

			this.totalPages =
				this.pdf.numPages;

			this.currentPage =
				this.engine.getCurrentPage();

			this.createStructure();

			this.updateLayout();

			this.bindEvents();

			this.emit(
			    'cruzflip:ready'
			);

			this.initialized = true;

			this.emit(
				'cruzflip:flipbookready'
			);
		};

	/**
	 * Create flipbook DOM structure.
	 */
	CFFlipbook.prototype.createStructure =
		function () {

			this.container =
				document.createElement(
					'div'
				);

			this.container.className =
				'cf-flipbook';

			this.container.setAttribute(
				'aria-label',
				'CruzFlip flipbook'
			);

			/*
			 * Page spread.
			 */
			const spread =
				document.createElement(
					'div'
				);

			spread.className =
				'cf-flipbook__spread';

			/*
			 * Left page.
			 */
			this.leftPage =
				this.createPage(
					'left'
				);

			/*
			 * Right page.
			 */
			this.rightPage =
				this.createPage(
					'right'
				);

			spread.appendChild(
				this.leftPage.element
			);

			spread.appendChild(
				this.rightPage.element
			);

			this.container.appendChild(
				spread
			);

			/*
			 * Insert before the existing
			 * document canvas.
			 */
			const body =
				this.viewer.querySelector(
					'.cf-viewer__body'
				);

			if (!body) {
				throw new Error(
					'CruzFlip: Viewer body not found.'
				);
			}

			body.appendChild(
				this.container
			);
		};

	/**
	 * Create a flipbook page.
	 *
	 * @param {string} side Page side.
	 * @returns {object}
	 */
	CFFlipbook.prototype.createPage =
		function (side) {

			const element =
				document.createElement(
					'div'
				);

			element.className =
				'cf-flipbook__page';

			element.classList.add(
				'cf-flipbook__page--' +
				side
			);

			const inner =
				document.createElement(
					'div'
				);

			inner.className =
				'cf-flipbook__page-inner';

			const canvas =
				document.createElement(
					'canvas'
				);

			canvas.className =
				'cf-flipbook__canvas';

			const number =
				document.createElement(
					'span'
				);

			number.className =
				'cf-flipbook__page-number';

			inner.appendChild(
				canvas
			);

			inner.appendChild(
				number
			);

			element.appendChild(
				inner
			);

			return {
				element: element,
				inner: inner,
				canvas: canvas,
				number: number,
				pageNumber: null
			};
		};

	/**
	 * Determine desktop/mobile layout.
	 */
	CFFlipbook.prototype.updateLayout =
		function () {

			this.isMobile =
				window.innerWidth <= 767;

			if (!this.container) {
				return;
			}

			this.container.classList.toggle(
				'cf-flipbook--mobile',
				this.isMobile
			);

			this.container.classList.toggle(
				'cf-flipbook--spread',
				!this.isMobile
			);
		};

	/**
	 * Bind events.
	 */
	CFFlipbook.prototype.bindEvents =
		function () {

			this.boundResize =
				() => {

					const previous =
						this.isMobile;

					this.updateLayout();

					/*
					 * Only re-render when crossing
					 * the mobile breakpoint.
					 */
					if (
						previous !==
						this.isMobile
					) {

						this.renderSpread(
							this.currentPage
						);
					}
				};

			window.addEventListener(
				'resize',
				this.boundResize
			);

			/*
			 * Follow normal document navigation.
			 *
			 * This gives us a bridge between
			 * Document Mode and Flipbook Mode.
			 */
			this.viewer.addEventListener(
				'cruzflip:pagechange',
				(event) => {

					if (!this.initialized) {
						return;
					}

					const page =
						event.detail &&
						event.detail.page
							? event.detail.page
							: this.engine.getCurrentPage();

					this.currentPage =
						page;

					this.renderSpread(
						page
					);
				}
			);
		};

	/**
	 * Render current spread.
	 *
	 * @param {number} pageNumber
	 */
	CFFlipbook.prototype.renderSpread =
		async function (pageNumber) {

			if (!this.pdf) {
				return;
			}

			pageNumber = parseInt(pageNumber, 10);

			if (isNaN(pageNumber)) {
				pageNumber = 1;
			}

			pageNumber = Math.max(
				1,
				Math.min(pageNumber, this.totalPages)
			);

			this.currentPage = pageNumber;

			this.container.classList.add(
				'cf-flipbook--rendering'
			);

			try {

				if (this.isMobile) {

					await this.renderPage(
						this.rightPage,
						pageNumber
					);

					this.clearPage(
						this.leftPage
					);

				} else if (pageNumber === 1) {

					await this.renderPage(
						this.rightPage,
						1
					);

					this.clearPage(
						this.leftPage
					);

				} else {

					let left =
						pageNumber;

					let right =
						pageNumber + 1;

					if (left % 2 !== 0) {

						left--;

						right--;

					}

					await Promise.all([

						this.renderPage(
							this.leftPage,
							left
						),

						right <= this.totalPages
							? this.renderPage(
								this.rightPage,
								right
							)
							: Promise.resolve(
								this.clearPage(
									this.rightPage
								)
							)

					]);

				}

			} finally {

				requestAnimationFrame(() => {

					this.container.classList.remove(
						'cf-flipbook--rendering'
					);

				});

			}

		};

	/**
	 * Render one page into flipbook canvas.
	 *
	 * @param {object} target Page object.
	 * @param {number} pageNumber Page number.
	 */
	CFFlipbook.prototype.renderPage =
		async function (
			target,
			pageNumber
		) {

			if (
				!target ||
				!pageNumber
			) {
				return;
			}

			const page =
				await this.pdf.getPage(
					pageNumber
				);

			const baseViewport =
				page.getViewport({
					scale: 1
				});

			/*
			 * The actual size will be controlled
			 * by CSS. We use a moderate render
			 * scale for this foundation.
			 */
			const targetWidth =
				this.isMobile
					? this.container.clientWidth
					: Math.floor(
						this.container.clientWidth /
						2
					);

			const safeWidth =
				Math.max(
					targetWidth,
					300
				);

			const scale =
				safeWidth /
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
					window.devicePixelRatio ||
					1,
					2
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
				'cf-flipbook__canvas';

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

			/*
			 * Render off-screen first.
			 */
			await page.render({
				canvasContext:
					context,
				viewport:
					viewport
			}).promise;

			/*
			 * Swap only after rendering.
			 */
			target.canvas.replaceWith(
				canvas
			);

			target.canvas =
				canvas;

			target.pageNumber =
				pageNumber;

			target.number.textContent =
				pageNumber;

			target.element.dataset.page =
				pageNumber;
		};

	/**
	 * Clear a flipbook page.
	 *
	 * @param {object} target Page object.
	 */
	CFFlipbook.prototype.clearPage =
		function (target) {

			if (!target) {
				return;
			}

			target.canvas.width = 1;
			target.canvas.height = 1;

			target.canvas.style.width =
				'0px';

			target.canvas.style.height =
				'0px';

			target.pageNumber =
				null;

			target.number.textContent =
				'';

			delete target.element.dataset.page;
		};

	/**
	 * Go to a page.
	 *
	 * @param {number} pageNumber
	 */
	CFFlipbook.prototype.goToPage =
		function (pageNumber) {

			pageNumber =
				parseInt(
					pageNumber,
					10
				);

			if (
				isNaN(pageNumber)
			) {
				return;
			}

			pageNumber =
				Math.max(
					1,
					Math.min(
						pageNumber,
						this.totalPages
					)
				);

			if (
				pageNumber ===
				this.currentPage
			) {
				return;
			}

			const direction =
				pageNumber >
				this.currentPage
					? 'next'
					: 'prev';

			this.currentPage =
				pageNumber;

			this.container.classList.remove(
				'cf-flipbook--next',
				'cf-flipbook--prev'
			);

			void this.container.offsetWidth;

			this.container.classList.add(
				direction === 'next'
					? 'cf-flipbook--next'
					: 'cf-flipbook--prev'
			);

			this.engine.goToPage(
				pageNumber
			);

		};

	/**
	 * Next spread.
	 */
	CFFlipbook.prototype.next =
		function () {

			if (
				this.currentPage >=
				this.totalPages
			) {
				return;
			}

			const next =
				this.isMobile
					? this.currentPage + 1
					: this.currentPage === 1
						? 2
						: this.currentPage + 2;

			this.goToPage(
				Math.min(
					next,
					this.totalPages
				)
			);
		};

	/**
	 * Previous spread.
	 */
	CFFlipbook.prototype.previous =
		function () {

			if (
				this.currentPage <= 1
			) {
				return;
			}

			const previous =
				this.isMobile
					? this.currentPage - 1
					: this.currentPage <= 2
						? 1
						: this.currentPage - 2;

			this.goToPage(
				Math.max(
					previous,
					1
				)
			);
		};

	/**
	 * Emit event.
	 *
	 * @param {string} name Event name.
	 */
	CFFlipbook.prototype.emit =
		function (name) {

			this.viewer.dispatchEvent(
				new CustomEvent(
					name,
					{
						detail: {
							page:
								this.currentPage,
							total:
								this.totalPages
						}
					}
				)
			);
		};

	/**
	 * Destroy flipbook.
	 */
	CFFlipbook.prototype.destroy =
		function () {

			if (
				this.boundResize
			) {

				window.removeEventListener(
					'resize',
					this.boundResize
				);
			}

			if (this.container) {

				this.container.remove();
			}

			this.container =
				null;

			this.initialized =
				false;
		};

	window.CruzFlip =
		window.CruzFlip || {};

	window.CruzFlip.CFFlipbook =
		CFFlipbook;

})(window, document);