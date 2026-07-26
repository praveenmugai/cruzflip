/**
 * CruzFlip Viewer.
 */
(function (window, document) {

	'use strict';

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

			/*
			 * Fit PDF to available width and render
			 * the first page.
			 */
			await engine.fitWidth();

			/*
			 * Initialise toolbar after the first
			 * page has been rendered.
			 */
			if (
				window.CruzFlip.CFToolbar
			) {

				viewer.cruzFlip.toolbar =
					new window.CruzFlip.CFToolbar(
						viewer,
						engine
					);
			}

			viewer.dataset.initialized =
				'true';

			viewer.classList.add(
				'cf-viewer--loaded'
			);

			if (loading) {
				loading.remove();
			}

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

	function init() {

		document
			.querySelectorAll(
				'.cf-viewer'
			)
			.forEach(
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