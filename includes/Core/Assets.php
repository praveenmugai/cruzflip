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
	 * Enqueue CruzFlip assets.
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

		wp_enqueue_script(
			'cruzflip-viewer',
			CRUZFLIP_URL . 'assets/js/viewer.js',
			array(),
			CRUZFLIP_VERSION,
			true
		);

		wp_script_add_data(
			'cruzflip-viewer',
			'type',
			'module'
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

		return has_shortcode( $post->post_content, 'cruzflip' );
	}
}