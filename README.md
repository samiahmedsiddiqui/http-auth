# HTTP Auth

![HTTP Auth](https://raw.githubusercontent.com/samiahmedsiddiqui/http-auth/main/.github/assets/banner.png)

Password-protect WordPress admin pages, staging and dev sites.

[![WordPress.org version](https://img.shields.io/wordpress/plugin/v/http-auth)](https://wordpress.org/plugins/http-auth/)
[![CI](https://github.com/samiahmedsiddiqui/http-auth/actions/workflows/ci.yml/badge.svg)](https://github.com/samiahmedsiddiqui/http-auth/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/samiahmedsiddiqui/http-auth)](license.txt)
[![Downloads](https://img.shields.io/wordpress/plugin/dt/http-auth)](https://wordpress.org/plugins/http-auth/advanced/)

[WordPress.org](https://wordpress.org/plugins/http-auth/) · [Support forum](https://wordpress.org/support/plugin/http-auth/) · [Packagist](https://packagist.org/packages/samiahmedsiddiqui/http-auth)

## How it works

HTTP Auth adds the browser's own username and password prompt (HTTP Basic Authentication) in front of your site. The prompt appears before WordPress loads, so bots and visitors never reach the login form or the page without it. It is separate from WordPress logins: the browser remembers the credentials until it is closed.

Each site URL gets one of three protections:

| Protection | What asks for a password | Typical use |
|---|---|---|
| **None** | Nothing | Public sites |
| **Admin Site** | `wp-login.php`, admin pages and `xmlrpc.php` | Production and multisite |
| **Complete Site** | Every page | Development and staging |

`admin-ajax.php` and logout links stay open in Admin Site mode so the frontend keeps working. WP-Cron and WP-CLI are never blocked.

## Quick start

1. Go to **Settings > HTTP Auth** (Network Admin > Settings > HTTP Auth when network activated).
2. In the **Admin Site** or **Complete Site** tab, set a username and password and turn protection on.
3. In the **Sites** tab, choose the protection for each site URL.

## Example: one database for every environment

Hosts like WP Engine, Kinsta and Pantheon copy the database between environments and rewrite the site URL in it. HTTP Auth stores its site list encoded so it is not rewritten, and each environment picks its own row:

| Site URL | Protection |
|---|---|
| `example.com` | Admin Site |
| `staging.example.com` | Complete Site |
| `*.dev.example.com` | Complete Site |
| Any other site | None |

Matching rules:

- URLs are written without `http(s)://`, e.g. `example.com` or `example.com/blog` for a subdirectory site.
- `*` is a wildcard. An exact URL beats a wildcard, and a more specific wildcard beats a broader one.
- URLs are matched against the site URL set in WordPress, never the address sent by the visitor.

Any row, including "Any other site", can use its own username, password and message instead of its mode's.

## Features

- Per site protection with wildcards and a default (None or Admin Site) for other sites.
- Site URLs defined in settings or in code.
- Credentials per mode and per site, hashed with `wp_hash_password()` and never shown.
- Multisite: network wide settings in Network Admin when network activated.
- Brute-force throttling: 10 failed attempts from one IP block it for 15 minutes.
- Lockout escape from `wp-config.php`.
- Protected pages are never cached.

## Requirements

WordPress 4.9+ and PHP 7.2+.

## Installation

- **WordPress:** Plugins > Add New, search for "HTTP Auth".
- **Composer (Packagist):** `composer require samiahmedsiddiqui/http-auth`
- **Composer (WPackagist):** `composer require wpackagist-plugin/http-auth`

Composer installs use [`composer/installers`](https://github.com/composer/installers) to place the plugin in `wp-content/plugins/http-auth/`.

Upgrading from 0.3.x or 1.0.x keeps your settings, including each site's settings on multisite, and rolling back to 1.0.x still works.

## Configuration in code

List every environment in `wp-config.php`, a plugin or `functions.php`, then choose the protection for each URL in the Sites tab. Code is never rewritten by environment pushes.

```php
define( 'HTTP_AUTH_SITE_URLS', array( 'example.com', 'staging.example.com', '*.dev.example.com' ) );
```

| Constant | Purpose |
|---|---|
| `HTTP_AUTH_SITE_URLS` | Site URLs, as an array or a comma separated string |
| `HTTP_AUTH_DISABLE` | `true` turns protection off without changing settings |

| Filter | Purpose |
|---|---|
| `http_auth_site_urls` | Add or change the site URLs defined in code |
| `http_auth_is_protected_request` | Return `false` to skip protection for a request |
| `http_auth_max_attempts` | Failed attempts allowed per IP (default `10`, `0` disables throttling) |
| `http_auth_lockout_duration` | Lockout in seconds (default 15 minutes) |
| `http_auth_client_ip` | Client IP used for throttling, e.g. behind a proxy |

Skip protection for a REST API route:

```php
add_filter( 'http_auth_is_protected_request', function ( $protected ) {
	$uri = isset( $_SERVER['REQUEST_URI'] ) ? $_SERVER['REQUEST_URI'] : '';
	return 0 === strpos( $uri, '/wp-json/my-app/' ) ? false : $protected;
} );
```

Use the real client IP behind a trusted proxy:

```php
add_filter( 'http_auth_client_ip', function ( $ip ) {
	if ( ! empty( $_SERVER['HTTP_X_FORWARDED_FOR'] ) ) {
		$ips = explode( ',', $_SERVER['HTTP_X_FORWARDED_FOR'] );
		return trim( $ips[0] );
	}
	return $ip;
} );
```

## Troubleshooting

- **Locked out:** add `define( 'HTTP_AUTH_DISABLE', true );` to `wp-config.php`. Settings are kept.
- **The prompt keeps coming back:** PHP as CGI/FastCGI is not receiving the `Authorization` header. On Apache the plugin adds the rule to `.htaccess`; on Nginx add `fastcgi_param HTTP_AUTHORIZATION $http_authorization;`.
- **Some pages open without a prompt:** clear your page, host and CDN caches once after turning protection on.

More answers in the [FAQ](https://wordpress.org/plugins/http-auth/#faq).

## Development

Requirements: PHP 7.4+ and Composer for the tooling (the plugin runs on PHP 7.2+), Node 22.13+ (see `.nvmrc`), and Docker for the PHPUnit tests.

```bash
composer install
npm ci
```

| Command | What it does |
|---|---|
| `composer lint` | PHP coding standards (WPCS, PHPCompatibility) |
| `composer format` | Fix coding standards automatically |
| `composer analyse` | PHPStan |
| `npm run lint` | Stylelint and ESLint |
| `npm run build` | Minify `assets/css/*.css` |
| `npm run env:start` | Start WordPress in Docker with `@wordpress/env` |
| `npm run test:php` | PHPUnit integration tests (needs `env:start`) |
| `npm version <x.y.z>` | Update the version everywhere and rebuild |
| `node ../brand-kit/bin/images.mjs .` | Render the WordPress.org icons and banners, the README banner and the GitHub social preview from `design/symbol.svg` and `.brand-kit.json` (see [brand-kit](https://github.com/trunkcode/brand-kit/blob/main/docs/images.md)). |

CI runs through the shared workflows in [wp-plugin-tools](https://github.com/samiahmedsiddiqui/wp-plugin-tools), configured in `.wp-plugin-tools.json`: PHP syntax on 7.2 to 8.5, coding standards, PHPStan, stylelint, ESLint, a check that the minified CSS is up to date, PHPUnit and Plugin Check. Every pull request gets a WordPress Playground preview button. Publishing a GitHub release deploys to WordPress.org.

## Bug reports

Bug reports are welcome in [GitHub issues](https://github.com/samiahmedsiddiqui/http-auth/issues). For questions and help, please use the [support forum](https://wordpress.org/support/plugin/http-auth/).

## Author

[Sami Ahmed Siddiqui](https://www.linkedin.com/in/sami-ahmed-siddiqui/)

## License

GPLv3 or later.
