/**
 * CruzFlip Document Model
 *
 * Pure document state manager.
 *
 * Responsibilities:
 * - Current page
 * - Page navigation
 * - Spread calculation
 * - Mobile/Desktop layout logic
 *
 * Does NOT:
 * - Render pages
 * - Access the DOM
 * - Know anything about PDF.js
 * - Emit UI events
 */

(function (window) {

	'use strict';

	function CFDocumentModel(options) {

		options = options || {};

		this.totalPages = Math.max(
			1,
			parseInt(options.totalPages || 1, 10)
		);

		this.currentPage = 1;

		/*
		 * Treat first page as cover.
		 */
		this.cover = options.cover !== false;

		/*
		 * Reserved for future.
		 */
		this.rtl = !!options.rtl;

		/*
		 * Single page layout.
		 */
		this.mobile = !!options.mobile;
	}

	/**
	 * Initialise.
	 *
	 * @returns {CFDocumentModel}
	 */
	CFDocumentModel.prototype.init = function () {

		return this;
	};

	/**
	 * Destroy.
	 */
	CFDocumentModel.prototype.destroy = function () {

		// Reserved for future cleanup.
	};

	/**
	 * Total pages.
	 *
	 * @returns {number}
	 */
	CFDocumentModel.prototype.getTotalPages =
		function () {

			return this.totalPages;
		};

	/**
	 * Current page.
	 *
	 * @returns {number}
	 */
	CFDocumentModel.prototype.getCurrentPage =
		function () {

			return this.currentPage;
		};

	/**
	 * Enable / disable mobile mode.
	 *
	 * @param {boolean} mobile
	 */
	CFDocumentModel.prototype.setMobile =
		function (mobile) {

			this.mobile = !!mobile;
		};

	/**
	 * Go to a page.
	 *
	 * @param {number} page
	 *
	 * @returns {boolean}
	 */
	CFDocumentModel.prototype.goToPage =
		function (page) {

			page = parseInt(page, 10);

			if (isNaN(page)) {
				return false;
			}

			page = Math.max(
				1,
				Math.min(
					page,
					this.totalPages
				)
			);

			if (page === this.currentPage) {
				return false;
			}

			this.currentPage = page;

			return true;
		};

	/**
	 * Next page.
	 *
	 * @returns {boolean}
	 */
	CFDocumentModel.prototype.nextPage =
		function () {

			return this.goToPage(
				this.currentPage + 1
			);
		};

	/**
	 * Previous page.
	 *
	 * @returns {boolean}
	 */
	CFDocumentModel.prototype.previousPage =
		function () {

			return this.goToPage(
				this.currentPage - 1
			);
		};

	/**
	 * Next spread.
	 *
	 * @returns {boolean}
	 */
	CFDocumentModel.prototype.nextSpread =
		function () {

			if (this.mobile) {

				return this.nextPage();

			}

			/*
			 * Cover -> first spread
			 */
			if (this.currentPage === 1) {

				return this.goToPage(2);

			}

			/*
			 * Last left page of the last spread.
			 */
			const lastSpreadLeft =
				(this.totalPages % 2 === 0)
					? this.totalPages
					: this.totalPages - 1;

			/*
			 * Already on the last spread.
			 */
			if (
				this.currentPage >=
				lastSpreadLeft
			) {

				return false;

			}

			return this.goToPage(
				this.currentPage + 2
			);

		};

	/**
	 * Previous spread.
	 *
	 * @returns {boolean}
	 */
	CFDocumentModel.prototype.previousSpread =
		function () {

			if (this.mobile) {

				return this.previousPage();

			}

			/*
			 * Already on cover.
			 */
			if (this.currentPage === 1) {

				return false;

			}

			/*
			 * First spread -> cover.
			 */
			if (this.currentPage <= 2) {

				return this.goToPage(1);

			}

			return this.goToPage(
				this.currentPage - 2
			);

		};

	/**
	 * Current spread.
	 *
	 * @returns {Object}
	 */
	CFDocumentModel.prototype.getCurrentSpread =
		function () {

			/*
			 * Mobile = single page.
			 */
			if (this.mobile) {

				return {

					left: null,

					right: this.currentPage,

					index: this.currentPage,

					first:
						this.currentPage === 1,

					last:
						this.currentPage ===
						this.totalPages
				};
			}

			/*
			 * Cover page.
			 */
			if (
				this.cover &&
				this.currentPage === 1
			) {

				return {

					left: null,

					right: 1,

					index: 0,

					first: true,

					last:
						this.totalPages === 1
				};
			}

			let left;
			let right;

			if (
				this.currentPage % 2 === 0
			) {

				left = this.currentPage;

				right = this.currentPage + 1;

			} else {

				left = this.currentPage - 1;

				right = this.currentPage;
			}

			if (
				right > this.totalPages
			) {

				right = null;
			}

			return {

				left: left,

				right: right,

				index:
					Math.floor(
						left / 2
					),

				first:
					left <= 2,

				last:
					right === null ||
					right ===
					this.totalPages
			};
		};

	/**
	 * First page?
	 *
	 * @returns {boolean}
	 */
	CFDocumentModel.prototype.isFirstPage =
		function () {

			return (
				this.currentPage === 1
			);
		};

	/**
	 * Last page?
	 *
	 * @returns {boolean}
	 */
	CFDocumentModel.prototype.isLastPage =
		function () {

			return (
				this.currentPage ===
				this.totalPages
			);
		};

	/**
	 * Has cover?
	 *
	 * @returns {boolean}
	 */
	CFDocumentModel.prototype.hasCover =
		function () {

			return this.cover;
		};

	/**
	 * RTL?
	 *
	 * Reserved for future.
	 *
	 * @returns {boolean}
	 */
	CFDocumentModel.prototype.isRTL =
		function () {

			return this.rtl;
		};

	window.CruzFlip =
		window.CruzFlip || {};

	window.CruzFlip.CFDocumentModel =
		CFDocumentModel;

})(window);