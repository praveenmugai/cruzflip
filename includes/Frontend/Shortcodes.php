<?php
namespace CruzFlip\Frontend;

defined( 'ABSPATH' ) || exit;

/**
 * Registers CruzFlip shortcodes.
 */
final class Shortcodes {

	/**
	 * Constructor.
	 */
	public function __construct() {
		add_shortcode( 'cruzflip', array( $this, 'render' ) );
	}

	/**
	 * Render the CruzFlip viewer.
	 *
	 * Usage:
	 * [cruzflip pdf="https://example.com/file.pdf"]
	 *
	 * @param array|string $atts Shortcode attributes.
	 * @return string
	 */
	public function render( $atts ) {
		$atts = shortcode_atts(
			array(
				'pdf' => '',
			),
			$atts,
			'cruzflip'
		);

		$pdf_url = esc_url_raw( $atts['pdf'] );

		if ( empty( $pdf_url ) ) {
			if ( current_user_can( 'edit_posts' ) ) {
				return '<div class="cf-notice">CruzFlip: Please provide a PDF URL.</div>';
			}

			return '';
		}

		$viewer_id = wp_unique_id( 'cf-viewer-' );

		ob_start();
		include CRUZFLIP_PATH . 'templates/viewer.php';

		return ob_get_clean();
	}
}
