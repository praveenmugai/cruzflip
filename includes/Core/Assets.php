<?php
namespace CruzFlip\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Handles CruzFlip frontend assets.
 */
final class Assets {

	/**
	 * Constructor.
	 */
	public function __construct() {
		add_action( 'wp_enqueue_scripts', array( $this, 'enqueue' ) );
	}

	/**
	 * Enqueue CruzFlip frontend assets.
	 *
	 * @return void
	 */
	public function enqueue() {

		if ( ! $this->page_has_shortcode() ) {
			return;
		}

		/*
		 * CruzFlip styles.
		 */
		wp_enqueue_style(
			'cruzflip-viewer',
			CRUZFLIP_URL . 'assets/css/viewer.css',
			array(),
			CRUZFLIP_VERSION
		);

		/*
		 * PDF.js.
		 *
		 * PDF.js 3.11.174 exposes window.pdfjsLib.
		 */
		wp_enqueue_script(
			'cruzflip-pdfjs',
			CRUZFLIP_URL . 'libraries/pdfjs/build/pdf.js',
			array(),
			'3.11.174',
			true
		);

		/*
		 * Tell PDF.js where its worker is located.
		 *
		 * This must execute after pdf.js has loaded.
		 */
		wp_add_inline_script(
			'cruzflip-pdfjs',
			'window.pdfjsLib.GlobalWorkerOptions.workerSrc = ' .
			wp_json_encode(
				CRUZFLIP_URL . 'libraries/pdfjs/build/pdf.worker.js'
			) .
			';',
			'after'
		);

		/*
		 * CruzFlip PDF engine.
		 */
		wp_enqueue_script(
			'cruzflip-pdf-engine',
			CRUZFLIP_URL . 'assets/js/pdf-engine.js',
			array( 'cruzflip-pdfjs' ),
			CRUZFLIP_VERSION,
			true
		);

		/*
		 * CruzFlip viewer.
		 */
		wp_enqueue_script(
			'cruzflip-viewer',
			CRUZFLIP_URL . 'assets/js/viewer.js',
			array( 'cruzflip-pdf-engine' ),
			CRUZFLIP_VERSION,
			true
		);
	}

	/**
	 * Determine whether the current page contains CruzFlip shortcode.
	 *
	 * @return bool
	 */
	private function page_has_shortcode() {

		if ( ! is_singular() ) {
			return false;
		}

		$post = get_post();

		if ( ! $post instanceof \WP_Post ) {
			return false;
		}

		return has_shortcode(
			$post->post_content,
			'cruzflip'
		);
	}
}