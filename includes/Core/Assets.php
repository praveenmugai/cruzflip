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

		wp_enqueue_style(
			'cruzflip-viewer',
			CRUZFLIP_URL . 'assets/css/viewer.css',
			array(),
			CRUZFLIP_VERSION
		);

		/*
		 * PDF.js.
		 */
		wp_enqueue_script(
			'cruzflip-pdfjs',
			CRUZFLIP_URL . 'libraries/pdfjs/build/pdf.js',
			array(),
			'3.11.174',
			true
		);

		/*
		 * PDF.js worker.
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
		 * CruzFlip document model.
		 */
		wp_enqueue_script(
		    'cruzflip-document-model',
		    CRUZFLIP_URL . 'assets/js/document-model.js',
		    array(
		        'cruzflip-pdf-engine',
		    ),
		    CRUZFLIP_VERSION,
		    true
		);

		/*
		 * CruzFlip Page Renderer
		 */
		wp_enqueue_script(
			'cruzflip-page-renderer',
			CRUZFLIP_URL . 'assets/js/page-renderer.js',
			array(
				'cruzflip-pdf-engine',
				'cruzflip-document-model'
			),
			CRUZFLIP_VERSION,
			true
		);

		/*
		 * CruzFlip stage manager
		 */
		wp_enqueue_script(
			'cruzflip-stage-manager',
			CRUZFLIP_URL . 'assets/js/stage-manager.js',
			array(
				'cruzflip-page-renderer',
			),
			CRUZFLIP_VERSION,
			true
		);

		wp_enqueue_script(

			'cruzflip-scene-manager',

			CRUZFLIP_URL .
			'assets/js/scene-manager.js',

			array(

				'cruzflip-stage-manager'

			),

			CRUZFLIP_VERSION,

			true

		);

		/*
		 * CruzFlip Flipbook.
		 */
		wp_enqueue_script(
			'cruzflip-flipbook',
			CRUZFLIP_URL . 'assets/js/flipbook.js',
			array(
				'cruzflip-document-model',
			),
			CRUZFLIP_VERSION,
			true
		);

		/*
		 * CruzFlip thumbnails.
		 */
		wp_enqueue_script(
			'cruzflip-thumbnails',
			CRUZFLIP_URL . 'assets/js/thumbnails.js',
			array( 'cruzflip-pdf-engine' ),
			CRUZFLIP_VERSION,
			true
		);

		/*
		 * CruzFlip toolbar.
		 */
		wp_enqueue_script(
			'cruzflip-toolbar',
			CRUZFLIP_URL . 'assets/js/toolbar.js',
			array(
				'cruzflip-pdf-engine',
				'cruzflip-thumbnails',
			),
			CRUZFLIP_VERSION,
			true
		);

		/*
		 * CruzFlip viewer.
		 */
		wp_enqueue_script(
			'cruzflip-viewer',
			CRUZFLIP_URL . 'assets/js/viewer.js',
			array(
				'cruzflip-pdf-engine',
				'cruzflip-document-model',
				'cruzflip-page-renderer',
				'cruzflip-thumbnails',
				'cruzflip-toolbar',
			),
			CRUZFLIP_VERSION,
			true
		);
	}

	/**
	 * Determine whether current page contains CruzFlip shortcode.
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