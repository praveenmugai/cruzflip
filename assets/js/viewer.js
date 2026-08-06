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
			 * Check required components.
			 */
			if (
				!window.CruzFlip ||
				!window.CruzFlip.CFPDFEngine
			) {

				throw new Error(
					'CruzFlip PDF engine is not available.'
				);
			}

			if (
				!window.CruzFlip.CFDocumentModel
			) {

				throw new Error(
					'CruzFlip document model is not available.'
				);
			}

			if (
				!window.CruzFlip.CFPageRenderer
			) {

				throw new Error(
					'CruzFlip page renderer is not available.'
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

			const stage =
				new window.CruzFlip.CFStageManager(
					viewer
				);

			const scene =
				new window.CruzFlip.CFSceneManager(
					viewer
				);	

			/*
			 * Store initial application state.
			 */
			viewer.cruzFlip = {
				flipbook:
					new window.CruzFlip.CFFlipbook(
						viewer
					),

				engine: engine,

				model: null,

				renderer: null,

				stage: stage,

				scene: scene,

				toolbar: null,

				thumbnails: null,

				renderingSpread: false,

			};
			scene.stage = stage;

			/*
			 * Load PDF document.
			 */
			await engine.load();

			/*
			 * Create document model.
			 */
			const model =
				new window.CruzFlip.CFDocumentModel({

					totalPages:
						engine.getPageCount(),

					cover: true,

					mobile:
						window.innerWidth < 768

				});

			model.init();

			viewer.cruzFlip.model =
				model;

			/*
			 * Create page renderer.
			 */
			const renderer =
				new window.CruzFlip.CFPageRenderer(
					viewer,
					engine
				);

			viewer.cruzFlip.renderer =
				renderer;

			/*
			 * Fit the document to the available
			 * viewer width.
			 *
			 * The PDF engine calculates the scale.
			 */
			await engine.fitWidth();

			/*
			 * Render the initial spread.
			 */
			await renderCurrentSpread(
				viewer
			);

			/*
			 * Listen for page changes made by
			 * existing engine navigation.
			 *
			 * This is temporary integration logic.
			 * Later the document model will own
			 * navigation completely.
			 */
			viewer.addEventListener(
				'cruzflip:modelchange',
				async () => {

					try {

						await viewer.cruzFlip.engine.fitWidth();

					} catch (error) {

						console.error(
							'CruzFlip spread fit error:',
							error
						);

					}

				}
			);

			/*
			 * Re-render the current spread when
			 * zoom changes.
			 */
			viewer.addEventListener(
				'cruzflip:zoomchange',
				() => {

					renderCurrentSpread(
						viewer
					);
				}
			);

			/*
			 * Hide loading overlay only after
			 * the first spread is rendered.
			 */
			if (loading) {

				loading.classList.add(
					'cf-viewer__loading--hidden'
				);
			}

			/*
			 * Initialise thumbnails.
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
			 * Keyboard navigation.
			 */
			viewer.tabIndex = 0;

			viewer.addEventListener(
				'keydown',
				async function (event) {

					if (
						event.target.tagName === 'INPUT' ||
						event.target.tagName === 'TEXTAREA'
					) {
						return;
					}

					const model =
						viewer.cruzFlip.model;

					switch (event.key) {

						case 'ArrowRight': {

							event.preventDefault();

							if (
								model &&
								model.nextSpread()
							) {

								await renderCurrentSpread(
									viewer
								);

								viewer.dispatchEvent(
									new CustomEvent(
										'cruzflip:modelchange'
									)
								);

							}

							break;
						}

						case 'ArrowLeft': {

							event.preventDefault();

							if (
								model &&
								model.previousSpread()
							) {

								await renderCurrentSpread(
									viewer
								);

								viewer.dispatchEvent(
									new CustomEvent(
										'cruzflip:modelchange'
									)
								);

							}

							break;
						}

						case 'Home': {

							event.preventDefault();

							if (
								model &&
								model.goToPage(1)
							) {

								await renderCurrentSpread(
									viewer
								);

								viewer.dispatchEvent(
									new CustomEvent(
										'cruzflip:modelchange'
									)
								);

							}

							break;
						}

						case 'End': {

							event.preventDefault();

							if (
								model &&
								model.goToPage(
									model.getTotalPages()
								)
							) {

								await renderCurrentSpread(
									viewer
								);

								viewer.dispatchEvent(
									new CustomEvent(
										'cruzflip:modelchange'
									)
								);

							}

							break;
						}

					}

				}
			);

			/*
			 * Focus viewer so keyboard works.
			 */
			viewer.addEventListener(
			    'mouseenter',
			    function () {

			        viewer.focus();

			    }
			);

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
	 * Render the spread currently selected
	 * by the document model.
	 *
	 * @param {HTMLElement} viewer
	 */
	async function renderCurrentSpread(
		viewer
	) {

		if (
			!viewer.cruzFlip ||
			!viewer.cruzFlip.model ||
			!viewer.cruzFlip.renderer
		) {
			return;
		}

		if (
			viewer.cruzFlip.renderingSpread
		) {
			return;
		}

		const model =
			viewer.cruzFlip.model;

		const renderer =
			viewer.cruzFlip.renderer;

		if (
			typeof model.getCurrentSpread !==
			'function'
		) {

			console.error(
				'CruzFlip: Document model does not provide getCurrentSpread().'
			);

			return;
		}

		const spread =
			model.getCurrentSpread();

		if (!spread) {
			return;
		}

		viewer.cruzFlip.renderingSpread =
			true;

		try {

			const renderedSpread =
				await renderer.renderSpread(
					spread
				);

			if (
				renderedSpread &&
				!renderedSpread.stale
			) {

				renderer.showSpread(
					renderedSpread
				);
			}

		} catch (error) {

			console.error(
				'CruzFlip spread rendering error:',
				error
			);

		} finally {

			viewer.cruzFlip.renderingSpread =
				false;
		}
	}

	/**
	 * Synchronise document model state
	 * from the current PDF engine page.
	 *
	 * This is temporary while the toolbar
	 * still uses engine navigation.
	 *
	 * @param {HTMLElement} viewer
	 */
	function syncModelFromEngine(
		viewer
	) {

		if (
			!viewer.cruzFlip ||
			!viewer.cruzFlip.model ||
			!viewer.cruzFlip.engine
		) {
			return;
		}

		const model =
			viewer.cruzFlip.model;

		const engine =
			viewer.cruzFlip.engine;

		if (
			typeof model.goToPage !==
			'function'
		) {
			return;
		}

		const currentPage =
			engine.getCurrentPage();

		if (
			typeof model.getCurrentPage ===
				'function' &&
			model.getCurrentPage() ===
				currentPage
		) {
			return;
		}

		model.goToPage(
			currentPage
		);
	}

	/**
	 * Display an error message.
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
	 * Initialise all CruzFlip viewers.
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