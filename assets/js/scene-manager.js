/**
 * CruzFlip Scene Manager.
 */

(function (window) {

	'use strict';

	function CFSceneManager(viewer) {

		this.viewer = viewer;

		this.currentScene = null;

	}

	/**
	 * Set current scene.
	 *
	 * @param {HTMLElement} scene
	 */
	CFSceneManager.prototype.setScene =
		function (scene) {

			this.currentScene = scene;

		};

	/**
	 * Get current scene.
	 *
	 * @returns {HTMLElement|null}
	 */
	CFSceneManager.prototype.getScene =
		function () {

			return this.currentScene;

		};

	/**
	 * Replace current scene.
	 *
	 * @param {HTMLElement} scene
	 */
	CFSceneManager.prototype.replace =
		function (scene) {

			this.currentScene = scene;

		};

	/**
	 * Clear scene.
	 */
	CFSceneManager.prototype.clear =
		function () {

			this.currentScene = null;

		};

	window.CruzFlip =
		window.CruzFlip || {};

	window.CruzFlip.CFSceneManager =
		CFSceneManager;

})(window);