/**
 * CruzFlip PDF Engine.
 *
 * Uses PDF.js 3.11.174.
 */
(function (window) {

	'use strict';

	/**
	 * CruzFlip PDF engine.
	 *
	 * @param {HTMLElement} container Viewer container.
	 * @param {string} pdfUrl PDF URL.
	 */
	function CFPDFEngine(container, pdfUrl) {

		this.container = container;
		this.pdfUrl = pdfUrl;
		this.pdf = null;
		this.currentPage = 1;
		this.scale = 1.2;
	}

	/**
	 * Load the PDF document.
	 *
	 * @returns {Promise<void>}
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

		await this.renderPage(
			this.currentPage
		);
	};

	/**
	 * Render a PDF page.
	 *
	 * @param {number} pageNumber Page number.
	 * @returns {Promise<void>}
	 */
	CFPDFEngine.prototype.renderPage =
		async function (pageNumber) {

			if (!this.pdf) {
				return;
			}

			const page =
				await this.pdf.getPage(
					pageNumber
				);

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

			let canvas =
				canvasContainer.querySelector(
					'.cf-page-canvas'
				);

			if (!canvas) {

				canvas =
					document.createElement(
						'canvas'
					);

				canvas.className =
					'cf-page-canvas';

				canvasContainer.appendChild(
					canvas
				);
			}

			const context =
				canvas.getContext(
					'2d',
					{
						alpha: false
					}
				);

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

			context.setTransform(
				devicePixelRatio,
				0,
				0,
				devicePixelRatio,
				0,
				0
			);

			await page.render({
				canvasContext: context,
				viewport: viewport
			}).promise;
		};

	/**
	 * Get total page count.
	 *
	 * @returns {number}
	 */
	CFPDFEngine.prototype.getPageCount =
		function () {

			return this.pdf
				? this.pdf.numPages
				: 0;
		};

	/**
	 * Get current page.
	 *
	 * @returns {number}
	 */
	CFPDFEngine.prototype.getCurrentPage =
		function () {

			return this.currentPage;
		};

	window.CruzFlip =
		window.CruzFlip || {};

	window.CruzFlip.CFPDFEngine =
		CFPDFEngine;

})(window);