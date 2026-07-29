/**
 * CruzFlip PDF Engine.
 *
 * Uses PDF.js 3.11.174.
 */
(function (window) {

	'use strict';

	function CFPDFEngine(container, pdfUrl) {

		this.container = container;
		this.pdfUrl = pdfUrl;

		this.pdf = null;

		this.currentPage = 1;

		this.scale = 1;

		this.minScale = 0.5;
		this.maxScale = 3;

		this.rendering = false;
		this.renderToken = 0;
	}

	/**
	 * Load PDF.
	 */
	CFPDFEngine.prototype.load = async function () {

		if (!window.pdfjsLib) {
			throw new Error(
				'CruzFlip: PDF.js was not loaded.'
			);
		}

		if (!this.pdfUrl) {
			throw new Error(
				'CruzFlip: PDF URL is missing.'
			);
		}

		const loadingTask =
			window.pdfjsLib.getDocument({
				url: this.pdfUrl
			});

		this.pdf =
			await loadingTask.promise;
	};

	/**
	 * Render a page.
	 */
	CFPDFEngine.prototype.renderPage =
		async function (pageNumber) {

			if (!this.pdf) {
				return;
			}

			pageNumber = Math.max(
				1,
				Math.min(
					pageNumber,
					this.pdf.numPages
				)
			);

			const token = ++this.renderToken;

			this.rendering = true;

			const page =
				await this.pdf.getPage(
					pageNumber
				);

			/*
			 * A newer render request may have started
			 * while PDF.js was loading this page.
			 */
			if (token !== this.renderToken) {
				return;
			}

			const viewport =
				page.getViewport({
					scale: this.scale
				});

			const canvasContainer =
				this.container.querySelector(
					'.cf-viewer__canvas'
				);

			if (!canvasContainer) {
				throw new Error(
					'CruzFlip: Canvas container not found.'
				);
			}

			/*
			 * IMPORTANT:
			 *
			 * Render into a completely new canvas first.
			 * We don't touch the currently visible canvas
			 * until the new page is fully rendered.
			 */
			const newCanvas =
				document.createElement(
					'canvas'
				);

			newCanvas.className =
				'cf-page-canvas';

			const context =
				newCanvas.getContext(
					'2d',
					{
						alpha: false
					}
				);

			const devicePixelRatio =
				window.devicePixelRatio || 1;

			newCanvas.width =
				Math.floor(
					viewport.width *
					devicePixelRatio
				);

			newCanvas.height =
				Math.floor(
					viewport.height *
					devicePixelRatio
				);

			newCanvas.style.width =
				viewport.width + 'px';

			newCanvas.style.height =
				viewport.height + 'px';

			context.setTransform(
				devicePixelRatio,
				0,
				0,
				devicePixelRatio,
				0,
				0
			);

			/*
			 * Render the page into the hidden/off-screen
			 * canvas.
			 */
			await page.render({
				canvasContext: context,
				viewport: viewport
			}).promise;

			/*
			 * Ignore stale rendering requests.
			 */
			if (token !== this.renderToken) {
				return;
			}

			/*
			 * Only replace the visible canvas AFTER
			 * the new page has finished rendering.
			 */
			const oldCanvas =
				canvasContainer.querySelector(
					'.cf-page-canvas'
				);

			if (oldCanvas) {

				canvasContainer.replaceChild(
					newCanvas,
					oldCanvas
				);

			} else {

				canvasContainer.appendChild(
					newCanvas
				);
			}

			this.currentPage =
				pageNumber;

			this.rendering = false;

			this.emitPageChange();
		};

	/**
	 * Go to a specific page.
	 */
	CFPDFEngine.prototype.goToPage =
		async function (pageNumber) {

			if (!this.pdf) {
				return;
			}

			pageNumber = parseInt(
				pageNumber,
				10
			);

			if (isNaN(pageNumber)) {
				return;
			}

			if (
				pageNumber < 1 ||
				pageNumber > this.pdf.numPages
			) {
				return;
			}

			await this.renderPage(
				pageNumber
			);
		};

	/**
	 * Next page.
	 */
	CFPDFEngine.prototype.nextPage =
		async function () {

			if (!this.pdf) {
				return;
			}

			if (
				this.currentPage >=
				this.pdf.numPages
			) {
				return;
			}

			await this.renderPage(
				this.currentPage + 1
			);
		};

	/**
	 * Previous page.
	 */
	CFPDFEngine.prototype.previousPage =
		async function () {

			if (!this.pdf) {
				return;
			}

			if (this.currentPage <= 1) {
				return;
			}

			await this.renderPage(
				this.currentPage - 1
			);
		};

	/**
	 * Zoom to a specific scale.
	 */
	CFPDFEngine.prototype.setZoom =
		async function (scale) {

			scale = parseFloat(scale);

			if (isNaN(scale)) {
				return;
			}

			scale = Math.max(
				this.minScale,
				Math.min(
					scale,
					this.maxScale
				)
			);

			this.scale = scale;

			/*
			 * Rendering is now handled by the
			 * Page Renderer.
			 *
			 * Do NOT call renderPage() here.
			 */
			this.emitZoomChange();
		};

	/**
	 * Zoom in.
	 */
	CFPDFEngine.prototype.zoomIn =
		async function () {

			const nextScale =
				this.scale + 0.25;

			await this.setZoom(
				nextScale
			);
		};

	/**
	 * Zoom out.
	 */
	CFPDFEngine.prototype.zoomOut =
		async function () {

			const nextScale =
				this.scale - 0.25;

			await this.setZoom(
				nextScale
			);
		};

	/**
	 * Fit the current page or spread completely
	 * inside the available viewer area.
	 */
	CFPDFEngine.prototype.fitWidth =
		async function () {

			if (!this.pdf) {
				return;
			}

			const container =
				this.container.querySelector(
					'.cf-viewer__canvas'
				);

			if (!container) {
				return;
			}

			const availableWidth =
				container.clientWidth;

			const availableHeight =
				container.clientHeight;

			if (
				!availableWidth ||
				!availableHeight
			) {
				return;
			}

			/*
			 * Determine whether we are displaying
			 * one page or a two-page spread.
			 */
			const model =
				this.container.cruzFlip &&
				this.container.cruzFlip.model
					? this.container.cruzFlip.model
					: null;

			let pageCount = 1;

			if (
				model &&
				typeof model.getCurrentSpread ===
					'function'
			) {

				const spread =
					model.getCurrentSpread();

				if (
					spread &&
					spread.left &&
					spread.right &&
					!model.mobile
				) {
					pageCount = 2;
				}
			}

			/*
			 * Get the actual PDF page dimensions
			 * at scale 1.
			 */
			const page =
				await this.pdf.getPage(
					this.currentPage
				);

			const viewport =
				page.getViewport({
					scale: 1
				});

			if (
				!viewport.width ||
				!viewport.height
			) {
				return;
			}

			/*
			 * Calculate the maximum scale that
			 * fits horizontally.
			 *
			 * For a spread, two pages share the
			 * available width.
			 */
			const widthScale =
				availableWidth /
				(
					viewport.width *
					pageCount
				);

			/*
			 * Calculate the maximum scale that
			 * fits vertically.
			 */
			const heightScale =
				availableHeight /
				viewport.height;

			/*
			 * Use whichever constraint is smaller.
			 *
			 * This guarantees the complete page
			 * or spread remains visible.
			 */
			let scale =
				Math.min(
					widthScale,
					heightScale
				);

			scale =
				Math.max(
					this.minScale,
					Math.min(
						scale,
						this.maxScale
					)
				);

			this.scale =
				scale;

			/*
			 * Do not render directly here.
			 *
			 * viewer.js will render the current
			 * spread after the zoomchange event.
			 */
			this.emitZoomChange();
		};

	/**
	 * Calculate a scale for a target layout width.
	 *
	 * @param {number} layoutWidth
	 * @param {number} pageNumber
	 * @returns {Promise<number>}
	 */
	CFPDFEngine.prototype.getFitScale =
		async function (
			layoutWidth,
			pageNumber
		) {

			if (!this.pdf) {
				return this.scale;
			}

			pageNumber =
				parseInt(
					pageNumber,
					10
				) || this.currentPage;

			pageNumber =
				Math.max(
					1,
					Math.min(
						pageNumber,
						this.pdf.numPages
					)
				);

			const page =
				await this.pdf.getPage(
					pageNumber
				);

			const viewport =
				page.getViewport({
					scale: 1
				});

			if (
				!viewport.width ||
				!layoutWidth
			) {
				return this.scale;
			}

			let scale =
				layoutWidth /
				viewport.width;

			scale =
				Math.max(
					this.minScale,
					Math.min(
						scale,
						this.maxScale
					)
				);

			return scale;
		};	

	/**
	 * Get current page.
	 */
	CFPDFEngine.prototype.getCurrentPage =
		function () {

			return this.currentPage;
		};

	/**
	 * Get page count.
	 */
	CFPDFEngine.prototype.getPageCount =
		function () {

			return this.pdf
				? this.pdf.numPages
				: 0;
		};

	/**
	 * Get current zoom.
	 */
	CFPDFEngine.prototype.getZoom =
		function () {

			return this.scale;
		};

	/**
	 * Check if previous page exists.
	 */
	CFPDFEngine.prototype.canPrevious =
		function () {

			return this.currentPage > 1;
		};

	/**
	 * Check if next page exists.
	 */
	CFPDFEngine.prototype.canNext =
		function () {

			return this.pdf &&
				this.currentPage <
				this.pdf.numPages;
		};

	/**
	 * Emit page change event.
	 */
	CFPDFEngine.prototype.emitPageChange =
		function () {

			this.container.dispatchEvent(
				new CustomEvent(
					'cruzflip:pagechange',
					{
						detail: {
							page:
								this.currentPage,
							total:
								this.getPageCount()
						}
					}
				)
			);
		};

	/**
	 * Emit zoom change event.
	 */
	CFPDFEngine.prototype.emitZoomChange =
		function () {

			this.container.dispatchEvent(
				new CustomEvent(
					'cruzflip:zoomchange',
					{
						detail: {
							zoom:
								this.scale
						}
					}
				)
			);
		};

	/**
	 * Get loaded PDF document.
	 *
	 * @returns {object|null}
	 */
	CFPDFEngine.prototype.getPDF =
		function () {

			return this.pdf;
		};

	window.CruzFlip =
		window.CruzFlip || {};

	window.CruzFlip.CFPDFEngine =
		CFPDFEngine;

})(window);