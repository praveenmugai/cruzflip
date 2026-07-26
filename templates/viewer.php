<?php
/**
 * CruzFlip viewer template.
 *
 * @var string $viewer_id Unique viewer ID.
 * @var string $pdf_url   PDF URL.
 */

defined( 'ABSPATH' ) || exit;
?>

<div
	class="cf-viewer"
	id="<?php echo esc_attr( $viewer_id ); ?>"
	data-pdf="<?php echo esc_url( $pdf_url ); ?>"
	data-mode="viewer"
>

	<div
		class="cf-viewer__toolbar"
		role="toolbar"
		aria-label="<?php esc_attr_e( 'CruzFlip viewer controls', 'cruzflip' ); ?>"
	>

		<div class="cf-viewer__brand">
			CruzFlip
		</div>

		<div class="cf-viewer__page-status">
			<span class="cf-page-info">1 / —</span>
		</div>

	</div>

	<div class="cf-viewer__body">

		<div class="cf-viewer__canvas"></div>

		<div
			class="cf-viewer__loading"
			role="status"
			aria-live="polite"
		>
			<?php esc_html_e( 'Loading document…', 'cruzflip' ); ?>
		</div>

	</div>

</div>