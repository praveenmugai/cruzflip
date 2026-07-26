/**
 * CruzFlip viewer bootstrap.
 */
(function () {
	'use strict';

	function initViewer(viewer) {
		if (!viewer) {
			return;
		}

		const pdfUrl = viewer.dataset.pdf;

		if (!pdfUrl) {
			return;
		}

		// PDF.js integration will be added in the next milestone.
		viewer.dataset.initialized = 'true';

		console.info('CruzFlip viewer ready:', pdfUrl);
	}

	function init() {
		document.querySelectorAll('.cf-viewer').forEach(initViewer);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
