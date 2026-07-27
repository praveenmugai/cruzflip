/**
 * CruzFlip Viewer.
 */
(function (window, document) {

	'use strict';

	/**
	 * Initialise a CruzFlip viewer instance.
	 *
	 * @param {HTMLElement} viewer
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

			/*
			 * Make sure the PDF engine is available.
			 */
			if (
				!window.CruzFlip ||
				!window.CruzFlip.CFPDFEngine
			) {

				throw new Error(
					'CruzFlip PDF engine is not available.'
				);
			}

			/*
			 * Make sure the document model is available.
			 */
			if (
				!window.CruzFlip.CFDocumentModel
			) {

				throw new Error(
					'CruzFlip document model is not available.'
				);
			}

			/*
			 * Create PDF engine.
			 */
			const engine =
				new window.CruzFlip.CFPDFEngine(
					viewer,
					pdfUrl
				);

			/*
			 * Store the initial application state.
			 *
			 * The model will be added after the PDF
			 * has successfully loaded because we need
			 * the total page count.
			 */
			viewer.cruzFlip = {

				engine: engine,

				model: null,

				toolbar: null,

				thumbnails: null

			};

			/*
			 * Load PDF document.
			 */
			await engine.load();

			/*
			 * Make sure the engine exposes the
			 * document page count.
			 */
			if (
				typeof engine.getPageCount !==
				'function'
			) {

				throw new Error(
					'CruzFlip PDF engine does not provide getPageCount().'
				);
			}

			/*
			 * Create the document model.
			 *
			 * The model is responsible for document
			 * state and page navigation logic.
			 */
			const model =
				new window.CruzFlip.CFDocumentModel({

					totalPages:
						engine.getPageCount(),

					cover: true,

					mobile:
						window.innerWidth < 768

				});

			/*
			 * Initialise the document model.
			 */
			model.init();

			/*
			 * Store the model.
			 */
			viewer.cruzFlip.model =
				model;

			/*
			 * Fit PDF to available width and
			 * render the initial page.
			 */
			await engine.fitWidth();

			/*
			 * Hide loading overlay only after
			 * the initial document render succeeds.
			 */
			if (loading) {

				loading.classList.add(
					'cf-viewer__loading--hidden'
				);
			}

			/*
			 * Initialise thumbnails.
			 *
			 * For now thumbnails continue to use
			 * the PDF engine directly. They will be
			 * connected to the document model in the
			 * next integration step.
			 */
			if (
				window.CruzFlip.CFThumbnails
			) {

				viewer.cruzFlip.thumbnails =
					new window.CruzFlip.CFThumbnails(
						viewer,
						engine
					);
			}

			/*
			 * Initialise toolbar.
			 *
			 * For now toolbar continues to use
			 * the PDF engine directly. We will move
			 * navigation to the document model next.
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

			/*
			 * Mark viewer as fully initialised.
			 */
			viewer.dataset.initialized =
				'true';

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
	 * Display an error message inside
	 * the loading element.
	 *
	 * @param {HTMLElement} viewer
	 * @param {string} message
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
	 * Initialise all CruzFlip viewers
	 * on the current page.
	 */
	function init() {

		document
			.querySelectorAll(
				'.cf-viewer'
			)
			.forEach(
				initViewer
			);
	}

	/*
	 * Initialise when DOM is ready.
	 */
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