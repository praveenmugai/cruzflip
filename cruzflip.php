<?php
/**
 * Plugin Name: CruzFlip
 * Plugin URI: https://cruzbytes.com
 * Description: Modern PDF & Flipbook Viewer for WordPress.
 * Version: 0.1.0
 * Requires at least: 6.8
 * Requires PHP: 8.0
 * Author: Cruzbytes Solutions
 * Author URI: https://cruzbytes.com
 * License: GPL v2 or later
 * Text Domain: cruzflip
 * Domain Path: /languages
 */

defined( 'ABSPATH' ) || exit;

/*
|--------------------------------------------------------------------------
| Plugin Constants
|--------------------------------------------------------------------------
*/

define( 'CRUZFLIP_VERSION', '0.1.0' );
define( 'CRUZFLIP_FILE', __FILE__ );
define( 'CRUZFLIP_PATH', plugin_dir_path( __FILE__ ) );
define( 'CRUZFLIP_URL', plugin_dir_url( __FILE__ ) );
define( 'CRUZFLIP_BASENAME', plugin_basename( __FILE__ ) );

/*
|--------------------------------------------------------------------------
| Load Core
|--------------------------------------------------------------------------
*/

require_once CRUZFLIP_PATH . 'includes/Core/Autoloader.php';

CruzFlip\Core\Autoloader::register();

CruzFlip\Core\Plugin::instance();