/**
 * CruzFlip Toolbar.
 */
(function (window) {

	'use strict';

	function CFToolbar(viewer, engine) {

		this.viewer = viewer;
		this.engine = engine;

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
	 * @returns {object|null}
	 */
	CFToolbar.prototype.getModel =
		function () {

			if (
				!this.viewer.cruzFlip
			) {
				return null;
			}

			return this.viewer.cruzFlip.model ||
				null;
		};

	/**
	 * Navigate to next page/spread.
	 */
	CFToolbar.prototype.nextPage =
		async function () {

			const model =
				this.getModel();

			if (
				!model ||
				typeof model.nextSpread !==
					'function'
			) {

				console.error(
					'CruzFlip: Document model nextSpread() is not available.'
				);

				return;
			}

			if (!model.nextSpread()) {
				return;
			}

			this.viewer.dispatchEvent(
				new CustomEvent(
					'cruzflip:modelchange'
				)
			);

			this.update();
		};

	/**
	 * Navigate to previous page/spread.
	 */
	CFToolbar.prototype.previousPage =
		async function () {

			const model =
				this.getModel();

			if (
				!model ||
				typeof model.previousSpread !==
					'function'
			) {

				console.error(
					'CruzFlip: Document model previousSpread() is not available.'
				);

				return;
			}

			if (!model.previousSpread()) {
				return;
			}

			this.viewer.dispatchEvent(
				new CustomEvent(
					'cruzflip:modelchange'
				)
			);

			this.update();
		};

	/**
	 * Bind toolbar events.
	 */
	CFToolbar.prototype.bindEvents =
		function () {

			/*
			 * Previous.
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
			 * Next.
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
			 * Model changed.
			 */
			this.viewer.addEventListener(
				'cruzflip:modelchange',
				() => {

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
	 * Update toolbar.
	 */
	CFToolbar.prototype.update =
		function () {

			const model =
				this.getModel();

			/*
			 * Until the model is ready,
			 * fall back to engine state.
			 */
			const current =
				model &&
				typeof model.getCurrentPage ===
					'function'
					? model.getCurrentPage()
					: this.engine.getCurrentPage();

			const total =
				model &&
				typeof model.getTotalPages ===
					'function'
					? model.getTotalPages()
					: this.engine.getPageCount();

			if (this.pageInfo) {

				this.pageInfo.textContent =
					current + ' / ' + total;

			}

			/*
			 * Navigation state belongs to
			 * the document model.
			 */
			if (this.previousButton) {

				const canPrevious =
					model &&
					typeof model.canPrevious ===
						'function'
						? model.canPrevious()
						: current > 1;

				this.previousButton.disabled =
					!canPrevious;

			}

			if (this.nextButton) {

				const canNext =
					model &&
					typeof model.canNext ===
						'function'
						? model.canNext()
						: current < total;

				this.nextButton.disabled =
					!canNext;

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