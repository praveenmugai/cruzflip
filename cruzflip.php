<?php
/**
 * Plugin Name: CruzFlip
 * Plugin URI: https://github.com/praveenmugai/cruzflip
 * Description: A modern PDF and flipbook viewer for WordPress.
 * Version: 0.4.0
 * Requires at least: 6.8
 * Requires PHP: 8.0
 * Author: Cruzbytes Solutions
 * Author URI: https://cruzbytes.com
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: cruzflip
 * Domain Path: /languages
 */

defined( 'ABSPATH' ) || exit;

define( 'CRUZFLIP_VERSION', '0.4.0' );
define( 'CRUZFLIP_FILE', __FILE__ );
define( 'CRUZFLIP_PATH', plugin_dir_path( __FILE__ ) );
define( 'CRUZFLIP_URL', plugin_dir_url( __FILE__ ) );
define( 'CRUZFLIP_BASENAME', plugin_basename( __FILE__ ) );

require_once CRUZFLIP_PATH . 'includes/Core/Autoloader.php';

\CruzFlip\Core\Autoloader::register();
\CruzFlip\Core\Plugin::instance();
