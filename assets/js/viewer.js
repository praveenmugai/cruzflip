/**
 * CruzFlip Viewer.
 */
(function (window, document) {

	'use strict';

	/**
	 * Initialise a CruzFlip viewer.
	 *
	 * @param {HTMLElement} viewer Viewer element.
	 */
	async function initViewer(viewer) {

		if (
			viewer.dataset.initialized === 'true'
		) {
			return;
		}

		const pdfUrl =
			viewer.dataset.pdf;

		if (!pdfUrl) {

			showError(
				viewer,
				'CruzFlip: PDF URL is missing.'
			);

			return;
		}

		const loading =
			viewer.querySelector(
				'.cf-viewer__loading'
			);

		try {

			const engine =
				new window.CruzFlip.CFPDFEngine(
					viewer,
					pdfUrl
				);

			viewer.cruzFlip = {
				engine: engine
			};

			await engine.load();

			viewer.dataset.initialized =
				'true';

			viewer.classList.add(
				'cf-viewer--loaded'
			);

			if (loading) {
				loading.remove();
			}

			updatePageInfo(
				viewer,
				engine.getCurrentPage(),
				engine.getPageCount()
			);

		} catch (error) {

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
	 * Update page information.
	 *
	 * @param {HTMLElement} viewer Viewer.
	 * @param {number} current Current page.
	 * @param {number} total Total pages.
	 */
	function updatePageInfo(
		viewer,
		current,
		total
	) {

		const pageInfo =
			viewer.querySelector(
				'.cf-page-info'
			);

		if (pageInfo) {

			pageInfo.textContent =
				current + ' / ' + total;
		}
	}

	/**
	 * Display an error.
	 *
	 * @param {HTMLElement} viewer Viewer.
	 * @param {string} message Error message.
	 */
	function showError(
		viewer,
		message
	) {

		const loading =
			viewer.querySelector(
				'.cf-viewer__loading'
			);

		if (loading) {

			loading.textContent =
				message;

			loading.classList.add(
				'cf-viewer__error'
			);
		}
	}

	/**
	 * Initialise all CruzFlip viewers.
	 */
	function init() {

		const viewers =
			document.querySelectorAll(
				'.cf-viewer'
			);

		viewers.forEach(
			initViewer
		);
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

})(window, document);