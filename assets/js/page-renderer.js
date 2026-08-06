/**
 * CruzFlip Page Renderer.
 *
 * Responsible for rendering individual PDF pages
 * and page spreads.
 *
 * Does NOT:
 * - Manage document navigation.
 * - Load PDF documents.
 * - Control the toolbar.
 * - Own the document state.
 */
(function (window, document) {

	'use strict';

	function CFPageRenderer(viewer, engine) {

		this.viewer = viewer;
		this.engine = engine;

		this.renderToken = 0;
		this.rendering = false;

		this.canvasContainer =
			viewer.querySelector(
				'.cf-stage'
			);

		if (!this.canvasContainer) {

			throw new Error(
				'CruzFlip: Canvas container not found.'
			);
		}
	}

	/**
	 * Get loaded PDF document.
	 *
	 * @returns {object|null}
	 */
	CFPageRenderer.prototype.getPDF =
		function () {

			return this.engine.getPDF();
		};

	/**
	 * Get current rendering scale.
	 *
	 * @returns {number}
	 */
	CFPageRenderer.prototype.getScale =
		function () {

			const scale =
				this.engine.getZoom();

			return scale > 0
				? scale
				: 1;
		};

	/**
	 * Create a canvas for a PDF page.
	 *
	 * @param {object} page
	 * @param {object} viewport
	 *
	 * @returns {HTMLCanvasElement}
	 */
	CFPageRenderer.prototype.createCanvas =
		function (
			page,
			viewport
		) {

			const canvas =
				document.createElement(
					'canvas'
				);

			canvas.className =
				'cf-page-canvas';

			canvas.dataset.page =
				page.pageNumber;

			const context =
				canvas.getContext(
					'2d',
					{
						alpha: false
					}
				);

			if (!context) {

				throw new Error(
					'CruzFlip: Unable to create canvas context.'
				);
			}

			const devicePixelRatio =
				window.devicePixelRatio || 1;

			canvas.width =
				Math.floor(
					viewport.width *
					devicePixelRatio
				);

			canvas.height =
				Math.floor(
					viewport.height *
					devicePixelRatio
				);

			canvas.style.width =
				viewport.width + 'px';

			canvas.style.height =
				viewport.height + 'px';

			/*
			 * Render at device-pixel resolution
			 * while keeping the CSS dimensions
			 * at the actual viewport size.
			 */
			context.setTransform(
				devicePixelRatio,
				0,
				0,
				devicePixelRatio,
				0,
				0
			);

			return {
				canvas: canvas,
				context: context
			};
		};

	/**
	 * Render a single PDF page.
	 *
	 * This method creates and returns a canvas.
	 * It does not automatically replace the
	 * existing viewer canvas.
	 *
	 * @param {number} pageNumber
	 * @param {object} options
	 *
	 * @returns {Promise<HTMLCanvasElement|null>}
	 */
	CFPageRenderer.prototype.renderPage =
		async function (
			pageNumber,
			options
		) {

			options =
				options || {};

			const pdf =
				this.getPDF();

			if (!pdf) {

				throw new Error(
					'CruzFlip: PDF document is not loaded.'
				);
			}

			pageNumber =
				parseInt(
					pageNumber,
					10
				);

			if (
				isNaN(pageNumber)
			) {

				throw new Error(
					'CruzFlip: Invalid page number.'
				);
			}

			if (
				pageNumber < 1 ||
				pageNumber > pdf.numPages
			) {

				throw new Error(
					'CruzFlip: Page number is outside the document.'
				);
			}

			const token =
				++this.renderToken;

			this.rendering = true;

			try {

				const page =
					await pdf.getPage(
						pageNumber
					);

				/*
				 * Ignore stale render requests.
				 */
				if (
					token !== this.renderToken
				) {

					return null;
				}

				const scale =
					options.scale ||
					this.getScale();

				const viewport =
					page.getViewport({
						scale: scale
					});

				const result =
					this.createCanvas(
						page,
						viewport
					);

				await page.render({

					canvasContext:
						result.context,

					viewport:
						viewport

				}).promise;

				/*
				 * A newer render may have started
				 * while this page was rendering.
				 */
				if (
					token !== this.renderToken
				) {

					return null;
				}

				return result.canvas;

			} finally {

				if (
					token === this.renderToken
				) {

					this.rendering = false;
				}
			}
		};

	/**
	 * Render a page and place it into
	 * the viewer canvas container.
	 *
	 * @param {number} pageNumber
	 * @param {object} options
	 *
	 * @returns {Promise<HTMLCanvasElement|null>}
	 */
	CFPageRenderer.prototype.showPage =
		async function (
			pageNumber,
			options
		) {

			const canvas =
				await this.renderPage(
					pageNumber,
					options
				);

			if (!canvas) {
				return null;
			}

			this.canvasContainer.innerHTML =
				'';

			this.canvasContainer.appendChild(
				canvas
			);

			return canvas;
		};

	/**
	 * Render a two-page spread.
	 *
	 * @param {object} spread
	 * @param {object} options
	 *
	 * @returns {Promise<object>}
	 */
	CFPageRenderer.prototype.renderSpread =
		async function (
			spread,
			options
		) {

			options =
				options || {};

			if (!spread) {

				throw new Error(
					'CruzFlip: Spread data is missing.'
				);
			}

			const leftPage =
				spread.left
					? parseInt(
						spread.left,
						10
					)
					: null;

			const rightPage =
				spread.right
					? parseInt(
						spread.right,
						10
					)
					: null;

			/*
			 * A spread must have at least
			 * one page.
			 */
			if (
				!leftPage &&
				!rightPage
			) {

				throw new Error(
					'CruzFlip: Spread does not contain a page.'
				);
			}

			const token =
				++this.renderToken;

			this.rendering = true;

			try {

				const renderOptions = {

					scale:
						options.scale ||
						this.getScale()

				};

				/*
				 * Render both pages in parallel.
				 *
				 * This is important for the future
				 * flipbook renderer because both sides
				 * of a spread need to be ready before
				 * the transition starts.
				 */
				const pages =
					await Promise.all([

						leftPage
							? this.renderPageWithoutToken(
								leftPage,
								renderOptions
							)
							: Promise.resolve(null),

						rightPage
							? this.renderPageWithoutToken(
								rightPage,
								renderOptions
							)
							: Promise.resolve(null)

					]);

				/*
				 * Ignore stale spread renders.
				 */
				if (
					token !== this.renderToken
				) {

					return {

						left: null,

						right: null,

						stale: true

					};
				}

				return {

					left:
						pages[0],

					right:
						pages[1],

					stale:
						false

				};

			} finally {

				if (
					token === this.renderToken
				) {

					this.rendering = false;
				}
			}
		};

	/**
	 * Render a page without changing the
	 * renderer's global render token.
	 *
	 * Used internally by renderSpread().
	 *
	 * @param {number} pageNumber
	 * @param {object} options
	 *
	 * @returns {Promise<HTMLCanvasElement>}
	 */
	CFPageRenderer.prototype.renderPageWithoutToken =
		async function (
			pageNumber,
			options
		) {

			const pdf =
				this.getPDF();

			if (!pdf) {

				throw new Error(
					'CruzFlip: PDF document is not loaded.'
				);
			}

			const page =
				await pdf.getPage(
					pageNumber
				);

			const scale =
				options.scale ||
				this.getScale();

			const viewport =
				page.getViewport({
					scale: scale
				});

			const result =
				this.createCanvas(
					page,
					viewport
				);

			await page.render({

				canvasContext:
					result.context,

				viewport:
					viewport

			}).promise;

			return result.canvas;
		};

	/**
	 * Show a rendered spread.
	 *
	 * @param {object} spread
	 */
	CFPageRenderer.prototype.showSpread =
		function (spread) {

			if (!spread) {
				return;
			}

			this.canvasContainer.innerHTML = '';

			const spreadContainer =
				document.createElement(
					'div'
				);

			spreadContainer.className =
				'cf-spread';

			if (spread.left) {

				const left =
					document.createElement(
						'div'
					);

				left.className =
					'cf-spread__page cf-spread__page--left';

				left.appendChild(
					spread.left
				);

				spreadContainer.appendChild(
					left
				);

			}

			if (spread.right) {

				const right =
					document.createElement(
						'div'
					);

				right.className =
					'cf-spread__page cf-spread__page--right';

				right.appendChild(
					spread.right
				);

				spreadContainer.appendChild(
					right
				);

			}

			this.canvasContainer.appendChild(
				spreadContainer
			);

			this.animateSpread(
				spreadContainer
			);

		};

	/**
	 * Animate spread transition.
	 *
	 * @param {HTMLElement} spread
	 * @param {String} direction
	 */
	CFPageRenderer.prototype.animateSpread =
		function (
			spread,
			direction = 'next'
		) {

			if (
				!spread ||
				!spread.animate
			) {
				return;
			}

			const wrapper =
				this.canvasContainer;

			wrapper.style.overflow =
				'hidden';

			const offset =
				direction === 'next'
					? 20
					: -20;

			const animation =
				spread.animate(
					[
						{
							opacity:0.85,
							transform:
								`translate3d(${offset}px,0,0)`
						},
						{
							opacity:1,
							transform:
								'translate3d(0,0,0)'
						}
					],
					{
						duration:160,
						easing:'ease-out',
						fill:'both'
					}
				);

			animation.onfinish =
				function(){

					wrapper.style.overflow='';

				};

		};	

	/**
	 * Clear rendered pages.
	 */
	CFPageRenderer.prototype.clear =
		function () {

			/*
			 * Invalidate any render that is
			 * currently in progress.
			 */
			this.renderToken++;

			this.rendering = false;

			this.canvasContainer.innerHTML =
				'';
		};

	/**
	 * Is currently rendering?
	 *
	 * @returns {boolean}
	 */
	CFPageRenderer.prototype.isRendering =
		function () {

			return this.rendering;
		};

	window.CruzFlip =
		window.CruzFlip || {};

	window.CruzFlip.CFPageRenderer =
		CFPageRenderer;

})(window, document);