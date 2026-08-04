/**
 * CruzFlip Stage Manager.
 */
(function (window) {

	'use strict';

	function CFStageManager(viewer) {

		this.viewer = viewer;

		this.viewport = viewer.querySelector(
			'.cf-viewer__viewport'
		);

		this.stage = viewer.querySelector(
			'.cf-stage'
		);

		this.currentSpread = null;
		/*
		 * Layout state.
		 *
		 * StageManager owns the current
		 * viewport, spread and layout state.
		 */
		this.state = {

			viewport: {

				width: 0,

				height: 0

			},

			spread: {

				width: 0,

				height: 0

			},

			scroll: {

				left: 0,

				top: 0

			},

			zoom: 1

		};
		this.bindEvents();

	}

	/**
	 * Register the active spread.
	 *
	 * @param {HTMLElement} spread
	 */
	CFStageManager.prototype.setSpread =
		function (spread) {

			this.currentSpread = spread;

		};
	/**
	 * Mount a spread into the stage.
	 *
	 * @param {HTMLElement} spread
	 */
	CFStageManager.prototype.mount =
		function (spread) {

			if (!spread) {
				return;
			}

			this.viewer
				.querySelector(
					'.cf-viewer__canvas'
				)
				.innerHTML = '';

			this.viewer
				.querySelector(
					'.cf-viewer__canvas'
				)
				.appendChild(
					spread
				);

			this.setSpread(
				spread
			);

			this.layout();

		};

	/**
	 * Get the active spread.
	 *
	 * @returns {HTMLElement|null}
	 */
	CFStageManager.prototype.getSpread =
		function () {

			return this.currentSpread;

		};

	/**
	 * Get viewport dimensions.
	 *
	 * @returns {Object}
	 */
	CFStageManager.prototype.getViewportSize =
		function () {

			return {

				width:
					this.viewport.clientWidth,

				height:
					this.viewport.clientHeight

			};

		};

	/**
	 * Get spread dimensions.
	 *
	 * @returns {Object|null}
	 */
	CFStageManager.prototype.getSpreadSize =
		function () {

			if (!this.currentSpread) {

				return null;

			}

			return {

				width:
					this.currentSpread.offsetWidth,

				height:
					this.currentSpread.offsetHeight

			};

		};

	CFStageManager.prototype.measureViewport =
		function () {

			this.state.viewport.width =
				this.viewport.clientWidth;

			this.state.viewport.height =
				this.viewport.clientHeight;

			return this.state.viewport;

		};

	CFStageManager.prototype.measureSpread =
		function () {

			if (!this.currentSpread) {

				return null;

			}

			this.state.spread.width =
				this.currentSpread.scrollWidth;

			this.state.spread.height =
				this.currentSpread.scrollHeight;

			return this.state.spread;

		};

	CFStageManager.prototype.layout =
		function () {

			if (!this.currentSpread) {

				return;

			}

			const viewport =
				this.measureViewport();

			const spread =
				this.measureSpread();

			if (!spread) {

				return;

			}

			this.center(
				viewport,
				spread
			);

		};

	CFStageManager.prototype.center =
		function (
			viewport,
			spread
		) {

			console.debug(

				'Stage Layout',

				{

					viewport,

					spread

				}

			);

		};

	/**
	 * Register resize listeners.
	 */
	CFStageManager.prototype.bindEvents =
		function () {

			window.addEventListener(

				'resize',

				this.onResize.bind(
					this
				)

			);

		};
	/**
	 * Window resize handler.
	 */
	CFStageManager.prototype.onResize =
		function () {

			this.layout();

		};		

	window.CruzFlip =
		window.CruzFlip || {};

	window.CruzFlip.CFStageManager =
		CFStageManager;

})(window);