<?php
/**
 * Plugin Name:       SNKKY Precision Grid Gallery
 * Description:       A lightweight grid container block for image galleries. Up to 6 columns, aspect ratio presets, adjustable spacing and a built-in lightbox.
 * Version:           1.7.0
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Author:            Precision Grid
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       snkky-precision-grid-gallery
 * Domain Path:       /languages
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'PRECISION_GRID_BLOCK_NAME', 'precision-grid/gallery' );
define( 'PRECISION_GRID_VERSION', '1.7.0' );
define( 'PRECISION_GRID_DIR', plugin_dir_path( __FILE__ ) );
define( 'PRECISION_GRID_URL', plugin_dir_url( __FILE__ ) );

/**
 * Registers the precision-grid/gallery block type from block.json.
 *
 * @return void
 */
function precision_grid_register_block() {
	$block_args = array(
		'editor_script' => 'precision-grid-editor',
		'editor_style'  => 'precision-grid-editor',
	);

	$block_args = apply_filters( 'precision_grid_block_register_args', $block_args );

	// Metadata lives in block.json; asset handles are resolved by precision_grid_register_editor_assets().
	$metadata_file = PRECISION_GRID_DIR . 'block.json';

	register_block_type_from_metadata( $metadata_file, $block_args );

	do_action( 'precision_grid_block_registered', PRECISION_GRID_BLOCK_NAME );
}
add_action( 'init', 'precision_grid_register_block', 10 );

/**
 * Registers the editor script and style handles.
 *
 * @return void
 */
function precision_grid_register_editor_assets() {
	$deps = apply_filters( 'precision_grid_editor_script_deps', array() );

	wp_register_script(
		'precision-grid-editor',
		PRECISION_GRID_URL . 'assets/js/precision-grid-editor.min.js',
		array_merge( $deps, array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-i18n', 'wp-media-utils' ) ),
		PRECISION_GRID_VERSION,
		false
	);

	wp_register_style(
		'precision-grid-editor',
		PRECISION_GRID_URL . 'assets/css/precision-grid-editor.min.css',
		array( 'wp-edit-blocks' ),
		PRECISION_GRID_VERSION
	);

	do_action( 'precision_grid_editor_assets_registered', 'precision-grid-editor', $deps );
}
add_action( 'init', 'precision_grid_register_editor_assets', 5 );

/**
 * Enqueues the editor assets and registers script translations.
 *
 * @return void
 */
function precision_grid_enqueue_editor_assets() {
	wp_enqueue_script( 'precision-grid-editor' );
	wp_enqueue_style( 'precision-grid-editor' );

	wp_set_script_translations(
		'precision-grid-editor',
		'precision-grid',
		PRECISION_GRID_DIR . 'languages'
	);

	do_action( 'precision_grid_editor_assets_enqueued', array( 'precision-grid-editor' ) );
}
add_action( 'enqueue_block_editor_assets', 'precision_grid_enqueue_editor_assets' );

/**
 * Registers the frontend script and style handles.
 *
 * @return void
 */
function precision_grid_register_frontend_assets() {
	wp_register_script(
		'precision-grid-frontend',
		PRECISION_GRID_URL . 'assets/js/precision-grid-frontend.min.js',
		array(),
		PRECISION_GRID_VERSION,
		true
	);

	wp_register_style(
		'precision-grid-frontend',
		PRECISION_GRID_URL . 'assets/css/precision-grid-frontend.min.css',
		array(),
		PRECISION_GRID_VERSION
	);
}
add_action( 'init', 'precision_grid_register_frontend_assets', 5 );

/**
 * Enqueues the frontend assets on every page.
 *
 * Enqueued unconditionally because has_block() cannot see blocks inside
 * template parts, block templates, or reusable (synced) patterns (FSE);
 * the script is tiny and inert when no grid is present (see onReady guard).
 *
 * @return void
 */
function precision_grid_enqueue_frontend_assets() {
	wp_enqueue_style( 'precision-grid-frontend' );
	wp_enqueue_script( 'precision-grid-frontend' );

	wp_set_script_translations(
		'precision-grid-frontend',
		'precision-grid',
		PRECISION_GRID_DIR . 'languages'
	);
}
add_action( 'wp_enqueue_scripts', 'precision_grid_enqueue_frontend_assets' );
