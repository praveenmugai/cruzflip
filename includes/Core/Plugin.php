<?php
namespace CruzFlip\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Main CruzFlip application bootstrap.
 */
final class Plugin {

	/**
	 * Singleton instance.
	 *
	 * @var Plugin|null
	 */
	private static $instance = null;

	/**
	 * Get the plugin instance.
	 *
	 * @return Plugin
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}

		return self::$instance;
	}

	/**
	 * Constructor.
	 */
	private function __construct() {
		$this->register_hooks();
	}

	/**
	 * Register plugin modules.
	 *
	 * @return void
	 */
	private function register_hooks() {
		new Assets();
		new \CruzFlip\Frontend\Viewer();
		new \CruzFlip\Frontend\Shortcodes();
	}
}
