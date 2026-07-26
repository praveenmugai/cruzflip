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

		this.bindEvents();

		this.update();
	}

	/**
	 * Bind toolbar events.
	 */
	CFToolbar.prototype.bindEvents =
		function () {

			if (this.previousButton) {

				this.previousButton.addEventListener(
					'click',
					() => {
						this.engine.previousPage();
					}
				);
			}

			if (this.nextButton) {

				this.nextButton.addEventListener(
					'click',
					() => {
						this.engine.nextPage();
					}
				);
			}

			if (this.zoomOutButton) {

				this.zoomOutButton.addEventListener(
					'click',
					() => {
						this.engine.zoomOut();
					}
				);
			}

			if (this.zoomInButton) {

				this.zoomInButton.addEventListener(
					'click',
					() => {
						this.engine.zoomIn();
					}
				);
			}

			if (this.fitButton) {

				this.fitButton.addEventListener(
					'click',
					() => {
						this.engine.fitWidth();
					}
				);
			}

			if (this.fullscreenButton) {

				this.fullscreenButton.addEventListener(
					'click',
					() => {
						this.toggleFullscreen();
					}
				);
			}

			this.viewer.addEventListener(
				'cruzflip:pagechange',
				() => {
					this.update();
				}
			);

			this.viewer.addEventListener(
				'cruzflip:zoomchange',
				() => {
					this.updateZoom();
				}
			);

			document.addEventListener(
				'fullscreenchange',
				() => {
					this.updateFullscreenState();
				}
			);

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

						this.engine.previousPage();
					}

					if (
						event.key === 'ArrowRight'
					) {

						event.preventDefault();

						this.engine.nextPage();
					}
				}
			);
		};

	/**
	 * Update toolbar.
	 */
	CFToolbar.prototype.update =
		function () {

			const current =
				this.engine.getCurrentPage();

			const total =
				this.engine.getPageCount();

			if (this.pageInfo) {

				this.pageInfo.textContent =
					current + ' / ' + total;
			}

			if (this.previousButton) {

				this.previousButton.disabled =
					!this.engine.canPrevious();
			}

			if (this.nextButton) {

				this.nextButton.disabled =
					!this.engine.canNext();
			}

			this.updateZoom();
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
		};

	window.CruzFlip =
		window.CruzFlip || {};

	window.CruzFlip.CFToolbar =
		CFToolbar;

})(window);