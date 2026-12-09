<?php
/**
 * HTTP Auth setup.
 *
 * @package HTTPAuth
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Main HTTP Auth class.
 */
final class HTTP_Auth {
	/**
	 * HTTP Auth version.
	 *
	 * @var string
	 */
	public $version = HTTP_AUTH_VERSION;

	/**
	 * Class constructor.
	 */
	public function __construct() {
		$this->define_constants();
		$this->includes();
		$this->init_hooks();
	}

	/**
	 * Define HTTP Auth Constants.
	 *
	 * @since  1.0.0
	 * @access private
	 */
	private function define_constants() {
		$this->define( 'HTTP_AUTH_BASENAME', plugin_basename( HTTP_AUTH_FILE ) );
		$this->define( 'HTTP_AUTH_PATH', plugin_dir_path( HTTP_AUTH_FILE ) );
	}

	/**
	 * Define constant if not set already.
	 *
	 * @since  1.0.0
	 * @access private
	 *
	 * @param string      $name  Constant name.
	 * @param string|bool $value Constant value.
	 */
	private function define( $name, $value ) {
		if ( ! defined( $name ) ) {
			// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.VariableConstantNameFound -- Only HTTP_AUTH_* constants.
			define( $name, $value );
		}
	}

	/**
	 * Include required core files used in admin and on the frontend.
	 *
	 * @since  1.0.0
	 * @access private
	 */
	private function includes() {
		include_once HTTP_AUTH_PATH . 'includes/class-http-auth-config.php';
		include_once HTTP_AUTH_PATH . 'includes/class-http-auth-htaccess.php';
		include_once HTTP_AUTH_PATH . 'includes/class-http-auth-frontend.php';
		include_once HTTP_AUTH_PATH . 'admin/class-http-auth-admin.php';

		new HTTP_Auth_Frontend();
		new HTTP_Auth_Admin();
	}

	/**
	 * Hook into actions and filters.
	 *
	 * @since  1.0.0
	 * @access private
	 */
	private function init_hooks() {
		add_action( 'init', array( 'HTTP_Auth_Config', 'maybe_upgrade' ), 1 );

		register_activation_hook( HTTP_AUTH_FILE, array( __CLASS__, 'activate' ) );
		register_deactivation_hook( HTTP_AUTH_FILE, array( __CLASS__, 'deactivate' ) );
	}

	/**
	 * Re-add the .htaccess rules on plugin activation if HTTP Auth is enabled.
	 *
	 * @access public
	 * @since  1.1.0
	 */
	public static function activate() {
		if ( HTTP_Auth_Config::has_enabled_mode() ) {
			HTTP_Auth_Htaccess::add_rules();
		}
	}

	/**
	 * Remove the .htaccess rules on plugin deactivation.
	 *
	 * @access public
	 * @since  1.1.0
	 */
	public static function deactivate() {
		HTTP_Auth_Htaccess::remove_rules();
	}
}

new HTTP_Auth();
