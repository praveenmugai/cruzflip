/**
 * CruzFlip Toolbar.
 */
(function (window) {

	'use strict';

	function CFToolbar(viewer, engine) {

		this.viewer = viewer;
		this.engine = engine;

		/*
		 * Document model.
		 *
		 * The model is created by the viewer after
		 * the PDF document has loaded.
		 */
		this.model =
			viewer.cruzFlip &&
			viewer.cruzFlip.model
				? viewer.cruzFlip.model
				: null;

		this.pageInfo =
			viewer.querySelector(
				'.cf-page-info'
			);

		this.zoomInfo =
			viewer.querySelector(
				'.cf-zoom-info'
			);

		this.previousButton =
			viewer.querySelector(
				'[data-cf-action="previous"]'
			);

		this.nextButton =
			viewer.querySelector(
				'[data-cf-action="next"]'
			);

		this.zoomOutButton =
			viewer.querySelector(
				'[data-cf-action="zoom-out"]'
			);

		this.zoomInButton =
			viewer.querySelector(
				'[data-cf-action="zoom-in"]'
			);

		this.fitButton =
			viewer.querySelector(
				'[data-cf-action="fit"]'
			);

		this.fullscreenButton =
			viewer.querySelector(
				'[data-cf-action="fullscreen"]'
			);

		/*
		 * Thumbnail toggle button.
		 */
		this.thumbnailsButton =
			viewer.querySelector(
				'[data-cf-action="thumbnails"]'
			);

		this.bindEvents();

		this.update();
	}

	/**
	 * Get document model.
	 *
	 * @returns {Object|null}
	 */
	CFToolbar.prototype.getModel =
		function () {

			if (this.model) {
				return this.model;
			}

			if (
				this.viewer.cruzFlip &&
				this.viewer.cruzFlip.model
			) {

				this.model =
					this.viewer.cruzFlip.model;

				return this.model;
			}

			return null;
		};

	/**
	 * Bind toolbar events.
	 */
	CFToolbar.prototype.bindEvents =
		function () {

			/*
			 * Previous page.
			 */
			if (this.previousButton) {

				this.previousButton.addEventListener(
					'click',
					() => {

						this.previousPage();
					}
				);
			}

			/*
			 * Next page.
			 */
			if (this.nextButton) {

				this.nextButton.addEventListener(
					'click',
					() => {

						this.nextPage();
					}
				);
			}

			/*
			 * Zoom out.
			 */
			if (this.zoomOutButton) {

				this.zoomOutButton.addEventListener(
					'click',
					() => {

						this.engine.zoomOut();
					}
				);
			}

			/*
			 * Zoom in.
			 */
			if (this.zoomInButton) {

				this.zoomInButton.addEventListener(
					'click',
					() => {

						this.engine.zoomIn();
					}
				);
			}

			/*
			 * Fit to width.
			 */
			if (this.fitButton) {

				this.fitButton.addEventListener(
					'click',
					() => {

						this.engine.fitWidth();
					}
				);
			}

			/*
			 * Fullscreen.
			 */
			if (this.fullscreenButton) {

				this.fullscreenButton.addEventListener(
					'click',
					() => {

						this.toggleFullscreen();
					}
				);
			}

			/*
			 * Thumbnail drawer.
			 */
			if (this.thumbnailsButton) {

				this.thumbnailsButton.addEventListener(
					'click',
					() => {

						if (
							this.viewer.cruzFlip &&
							this.viewer.cruzFlip.thumbnails
						) {

							this.viewer.cruzFlip.thumbnails.toggle();
						}
					}
				);
			}

			/*
			 * Page changed.
			 */
			this.viewer.addEventListener(
				'cruzflip:pagechange',
				() => {

					this.syncModel();

					this.update();
				}
			);

			/*
			 * Zoom changed.
			 */
			this.viewer.addEventListener(
				'cruzflip:zoomchange',
				() => {

					this.updateZoom();
				}
			);

			/*
			 * Thumbnail drawer changed.
			 */
			this.viewer.addEventListener(
				'cruzflip:thumbnailschange',
				() => {

					this.updateThumbnailState();
				}
			);

			/*
			 * Fullscreen changed.
			 */
			document.addEventListener(
				'fullscreenchange',
				() => {

					this.updateFullscreenState();
				}
			);

			/*
			 * Keyboard navigation.
			 */
			document.addEventListener(
				'keydown',
				(event) => {

					if (
						!this.viewer.matches(
							':fullscreen'
						) &&
						!this.viewer.contains(
							document.activeElement
						)
					) {
						return;
					}

					if (
						event.key === 'ArrowLeft'
					) {

						event.preventDefault();

						this.previousPage();
					}

					if (
						event.key === 'ArrowRight'
					) {

						event.preventDefault();

						this.nextPage();
					}
				}
			);
		};

	/**
	 * Go to previous page.
	 *
	 * The document model owns the page state.
	 */
	CFToolbar.prototype.previousPage =
		function () {

			const model =
				this.getModel();

			if (!model) {

				this.engine.previousPage();

				return;
			}

			if (
				model.isFirstPage()
			) {
				return;
			}

			model.previousPage();

			this.syncEngine();
			this.update();
		};

	/**
	 * Go to next page.
	 *
	 * The document model owns the page state.
	 */
	CFToolbar.prototype.nextPage =
		function () {

			const model =
				this.getModel();

			if (!model) {

				this.engine.nextPage();

				return;
			}

			if (
				model.isLastPage()
			) {
				return;
			}

			model.nextPage();

			this.syncEngine();
			this.update();
		};

	/**
	 * Synchronise the PDF engine with
	 * the current document model page.
	 *
	 * This is temporary integration logic.
	 *
	 * The future flipbook renderer will
	 * consume the model spread directly.
	 */
	CFToolbar.prototype.syncEngine =
		function () {

			const model =
				this.getModel();

			if (!model) {
				return;
			}

			const page =
				model.getCurrentPage();

			const enginePage =
				this.engine.getCurrentPage();

			if (
				page === enginePage
			) {
				return;
			}

			/*
			 * The current PDF engine already owns
			 * page rendering. We use its navigation
			 * methods to move it toward the model
			 * state.
			 */
			if (
				page > enginePage
			) {

				this.engine.nextPage();

				return;
			}

			if (
				page < enginePage
			) {

				this.engine.previousPage();
			}
		};

	/**
	 * Synchronise document model with
	 * the PDF engine.
	 *
	 * This is useful when another component
	 * changes the PDF engine page directly.
	 */
	CFToolbar.prototype.syncModel =
		function () {

			const model =
				this.getModel();

			if (!model) {
				return;
			}

			const current =
				this.engine.getCurrentPage();

			if (
				current !==
				model.getCurrentPage()
			) {

				model.goToPage(
					current
				);
			}
		};

	/**
	 * Update toolbar.
	 */
	CFToolbar.prototype.update =
		function () {

			const model =
				this.getModel();

			const current =
				model
					? model.getCurrentPage()
					: this.engine.getCurrentPage();

			const total =
				model
					? model.getTotalPages()
					: this.engine.getPageCount();

			if (this.pageInfo) {

				this.pageInfo.textContent =
					current + ' / ' + total;
			}

			if (this.previousButton) {

				this.previousButton.disabled =
					model
						? model.isFirstPage()
						: !this.engine.canPrevious();
			}

			if (this.nextButton) {

				this.nextButton.disabled =
					model
						? model.isLastPage()
						: !this.engine.canNext();
			}

			this.updateZoom();

			this.updateThumbnailState();
		};

	/**
	 * Update zoom display.
	 */
	CFToolbar.prototype.updateZoom =
		function () {

			if (!this.zoomInfo) {
				return;
			}

			const zoom =
				Math.round(
					this.engine.getZoom() * 100
				);

			this.zoomInfo.textContent =
				zoom + '%';
		};

	/**
	 * Update thumbnail button state.
	 */
	CFToolbar.prototype.updateThumbnailState =
		function () {

			if (!this.thumbnailsButton) {
				return;
			}

			const thumbnails =
				this.viewer.cruzFlip &&
				this.viewer.cruzFlip.thumbnails;

			const isOpen =
				thumbnails &&
				thumbnails.isOpen();

			this.thumbnailsButton.classList.toggle(
				'is-active',
				!!isOpen
			);

			this.thumbnailsButton.setAttribute(
				'aria-expanded',
				isOpen
					? 'true'
					: 'false'
			);

			this.thumbnailsButton.setAttribute(
				'aria-label',
				isOpen
					? 'Hide thumbnails'
					: 'Show thumbnails'
			);

			this.thumbnailsButton.setAttribute(
				'title',
				isOpen
					? 'Hide thumbnails'
					: 'Show thumbnails'
			);
		};

	/**
	 * Toggle fullscreen.
	 */
	CFToolbar.prototype.toggleFullscreen =
		async function () {

			try {

				if (
					document.fullscreenElement
				) {

					await document.exitFullscreen();

					return;
				}

				if (
					this.viewer.requestFullscreen
				) {

					await this.viewer.requestFullscreen();

					return;
				}

			} catch (error) {

				console.error(
					'CruzFlip fullscreen error:',
					error
				);
			}
		};

	/**
	 * Update fullscreen button.
	 */
	CFToolbar.prototype.updateFullscreenState =
		function () {

			if (!this.fullscreenButton) {
				return;
			}

			const isFullscreen =
				document.fullscreenElement ===
				this.viewer;

			const label =
				this.fullscreenButton.querySelector(
					'.cf-toolbar__label'
				);

			if (label) {

				label.textContent =
					isFullscreen
						? 'Exit'
						: 'Fullscreen';
			}

			this.fullscreenButton.setAttribute(
				'aria-label',
				isFullscreen
					? 'Exit fullscreen'
					: 'Enter fullscreen'
			);

			this.fullscreenButton.setAttribute(
				'title',
				isFullscreen
					? 'Exit fullscreen'
					: 'Enter fullscreen'
			);
		};

	window.CruzFlip =
		window.CruzFlip || {};

	window.CruzFlip.CFToolbar =
		CFToolbar;

})(window);