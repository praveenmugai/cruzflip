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

		<div class="cf-toolbar__left">

			<div class="cf-viewer__brand">
				CruzFlip
			</div>

			<div class="cf-toolbar__navigation">

				<button
					type="button"
					class="cf-toolbar__button"
					data-cf-action="previous"
					aria-label="<?php esc_attr_e( 'Previous page', 'cruzflip' ); ?>"
					title="<?php esc_attr_e( 'Previous page', 'cruzflip' ); ?>"
				>
					<span aria-hidden="true">‹</span>
				</button>

				<button
					type="button"
					class="cf-toolbar__button"
					data-cf-action="next"
					aria-label="<?php esc_attr_e( 'Next page', 'cruzflip' ); ?>"
					title="<?php esc_attr_e( 'Next page', 'cruzflip' ); ?>"
				>
					<span aria-hidden="true">›</span>
				</button>

			</div>

			<div
				class="cf-page-info"
				aria-live="polite"
			>
				1 / —
			</div>

		</div>

		<div class="cf-toolbar__right">

			<div class="cf-toolbar__zoom">

				<button
					type="button"
					class="cf-toolbar__button"
					data-cf-action="zoom-out"
					aria-label="<?php esc_attr_e( 'Zoom out', 'cruzflip' ); ?>"
					title="<?php esc_attr_e( 'Zoom out', 'cruzflip' ); ?>"
				>
					<span aria-hidden="true">−</span>
				</button>

				<span
					class="cf-zoom-info"
					aria-live="polite"
				>
					100%
				</span>

				<button
					type="button"
					class="cf-toolbar__button"
					data-cf-action="zoom-in"
					aria-label="<?php esc_attr_e( 'Zoom in', 'cruzflip' ); ?>"
					title="<?php esc_attr_e( 'Zoom in', 'cruzflip' ); ?>"
				>
					<span aria-hidden="true">+</span>
				</button>

			</div>

			<button
				type="button"
				class="cf-toolbar__button cf-toolbar__fit"
				data-cf-action="fit"
				aria-label="<?php esc_attr_e( 'Fit to width', 'cruzflip' ); ?>"
				title="<?php esc_attr_e( 'Fit to width', 'cruzflip' ); ?>"
			>
				<span class="cf-toolbar__label">
					<?php esc_html_e( 'Fit', 'cruzflip' ); ?>
				</span>
			</button>

			<button
				type="button"
				class="cf-toolbar__button cf-toolbar__fullscreen"
				data-cf-action="fullscreen"
				aria-label="<?php esc_attr_e( 'Enter fullscreen', 'cruzflip' ); ?>"
				title="<?php esc_attr_e( 'Enter fullscreen', 'cruzflip' ); ?>"
			>
				<span aria-hidden="true">⛶</span>
				<span class="cf-toolbar__label">
					<?php esc_html_e( 'Fullscreen', 'cruzflip' ); ?>
				</span>
			</button>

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