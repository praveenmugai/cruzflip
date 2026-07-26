/**
 * CruzFlip PDF Engine
 *
 * Handles PDF.js loading and page rendering.
 */

import {
	getDocument,
	GlobalWorkerOptions
} from '../../libraries/pdfjs/build/pdf.mjs';

GlobalWorkerOptions.workerSrc = new URL(
	'../../libraries/pdfjs/build/pdf.worker.mjs',
	import.meta.url
).toString();

/**
 * CruzFlip PDF Engine.
 */
export class CFPDFEngine {

	/**
	 * @param {HTMLElement} container Viewer container.
	 * @param {string} pdfUrl PDF URL.
	 */
	constructor( container, pdfUrl ) {
		this.container = container;
		this.pdfUrl = pdfUrl;
		this.pdf = null;
		this.currentPage = 1;
		this.scale = 1.2;
		this.canvas = null;
		this.context = null;
	}

	/**
	 * Load the PDF.
	 *
	 * @returns {Promise<void>}
	 */
	async load() {

		if ( ! this.pdfUrl ) {
			throw new Error( 'CruzFlip: PDF URL is missing.' );
		}

		const loadingTask = getDocument( {
			url: this.pdfUrl,
			disableAutoFetch: false,
			disableStream: false
		} );

		this.pdf = await loadingTask.promise;

		await this.renderPage( this.currentPage );
	}

	/**
	 * Render a PDF page.
	 *
	 * @param {number} pageNumber Page number.
	 * @returns {Promise<void>}
	 */
	async renderPage( pageNumber ) {

		if ( ! this.pdf ) {
			return;
		}

		const page = await this.pdf.getPage( pageNumber );

		const viewport = page.getViewport( {
			scale: this.scale
		} );

		const canvas = this.getCanvas();

		const context = canvas.getContext( '2d', {
			alpha: false
		} );

		const devicePixelRatio = window.devicePixelRatio || 1;

		canvas.width = Math.floor(
			viewport.width * devicePixelRatio
		);

		canvas.height = Math.floor(
			viewport.height * devicePixelRatio
		);

		canvas.style.width = `${viewport.width}px`;
		canvas.style.height = `${viewport.height}px`;

		context.setTransform(
			devicePixelRatio,
			0,
			0,
			devicePixelRatio,
			0,
			0
		);

		this.canvas = canvas;
		this.context = context;

		await page.render( {
			canvasContext: context,
			viewport: viewport
		} ).promise;
	}

	/**
	 * Create/retrieve the page canvas.
	 *
	 * @returns {HTMLCanvasElement}
	 */
	getCanvas() {

		let canvas = this.container.querySelector(
			'.cf-page-canvas'
		);

		if ( ! canvas ) {
			canvas = document.createElement( 'canvas' );

			canvas.className = 'cf-page-canvas';

			this.container
				.querySelector( '.cf-viewer__canvas' )
				.appendChild( canvas );
		}

		return canvas;
	}

	/**
	 * Get total page count.
	 *
	 * @returns {number}
	 */
	getPageCount() {
		return this.pdf ? this.pdf.numPages : 0;
	}

	/**
	 * Get current page.
	 *
	 * @returns {number}
	 */
	getCurrentPage() {
		return this.currentPage;
	}
}