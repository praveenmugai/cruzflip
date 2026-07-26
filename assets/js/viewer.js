/**
 * CruzFlip Viewer
 */

import { CFPDFEngine } from './pdf-engine.js';

(function () {

	'use strict';

	/**
	 * Initialise a single CruzFlip viewer.
	 *
	 * @param {HTMLElement} viewer Viewer element.
	 */
	async function initViewer( viewer ) {

		if ( ! viewer ) {
			return;
		}

		const pdfUrl = viewer.dataset.pdf;

		if ( ! pdfUrl ) {
			showError(
				viewer,
				'CruzFlip: No PDF URL was provided.'
			);

			return;
		}

		const loading = viewer.querySelector(
			'.cf-viewer__loading'
		);

		try {

			const engine = new CFPDFEngine(
				viewer,
				pdfUrl
			);

			viewer.cruzFlip = {
				engine
			};

			await engine.load();

			if ( loading ) {
				loading.remove();
			}

			viewer.classList.add(
				'cf-viewer--loaded'
			);

			updatePageInfo(
				viewer,
				engine.getCurrentPage(),
				engine.getPageCount()
			);

		} catch ( error ) {

			console.error(
				'CruzFlip PDF error:',
				error
			);

			showError(
				viewer,
				'Unable to load this PDF document.'
			);
		}
	}

	/**
	 * Show an error inside the viewer.
	 *
	 * @param {HTMLElement} viewer Viewer element.
	 * @param {string} message Error message.
	 */
	function showError( viewer, message ) {

		const loading = viewer.querySelector(
			'.cf-viewer__loading'
		);

		if ( loading ) {
			loading.textContent = message;
			loading.classList.add(
				'cf-viewer__error'
			);
		}
	}

	/**
	 * Update page information.
	 *
	 * @param {HTMLElement} viewer Viewer element.
	 * @param {number} current Current page.
	 * @param {number} total Total pages.
	 */
	function updatePageInfo(
		viewer,
		current,
		total
	) {

		const pageInfo = viewer.querySelector(
			'.cf-page-info'
		);

		if ( pageInfo ) {
			pageInfo.textContent =
				`${current} / ${total}`;
		}
	}

	/**
	 * Initialise all viewers.
	 */
	function init() {

		document
			.querySelectorAll( '.cf-viewer' )
			.forEach( initViewer );
	}

	if (
		document.readyState === 'loading'
	) {

		document.addEventListener(
			'DOMContentLoaded',
			init
		);

	} else {

		init();
	}

})();