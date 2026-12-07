<?php
/**
 * Constants and third-party functions PHPStan can't discover on its own,
 * e.g. constants the plugin defines at runtime.
 *
 * @package HTTP Auth
 */

// Defined at runtime by HTTP_Auth::define_constants().
define( 'HTTP_AUTH_BASENAME', 'http-auth/http-auth.php' );
define( 'HTTP_AUTH_PATH', dirname( __DIR__ ) . '/' );
