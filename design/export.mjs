/**
 * Export design/src SVGs to PNG with headless Chrome and the brand fonts.
 * Run with `node design/export.mjs [path/to/brand-assets]`.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const brand = path.resolve(root, process.argv[2] || '../brand-assets');
const chrome =
	process.env.CHROME ||
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const fonts = {
	Alata: path.join(brand, 'fonts/alata/Alata-Regular.ttf'),
	'Roboto Slab': path.join(brand, 'fonts/roboto-slab/RobotoSlab[wght].ttf'),
};
for (const file of Object.values(fonts)) {
	if (!fs.existsSync(file)) {
		throw new Error(`Font not found: ${file}`);
	}
}

const targets = [
	['icon.svg', '.wordpress-org/icon-256x256.png', 256, 256],
	['icon.svg', '.wordpress-org/icon-128x128.png', 128, 128],
	['banner-1544x500.svg', '.wordpress-org/banner-1544x500.png', 1544, 500],
	['banner-1544x500.svg', '.wordpress-org/banner-772x250.png', 772, 250],
	[
		'banner-1544x500-rtl.svg',
		'.wordpress-org/banner-1544x500-rtl.png',
		1544,
		500,
	],
	[
		'banner-1544x500-rtl.svg',
		'.wordpress-org/banner-772x250-rtl.png',
		772,
		250,
	],
	['readme-banner.svg', '.github/assets/banner.png', 1280, 320],
	['social-preview.svg', 'design/exports/social-preview.png', 1280, 640],
];

const fontFaces = Object.entries(fonts)
	.map(
		([family, file]) =>
			`@font-face{font-family:"${family}";src:url("file://${encodeURI(file)}");}`
	)
	.join('');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'http-auth-design-'));

for (const [src, out, width, height] of targets) {
	const svg = fs
		.readFileSync(path.join(root, 'design/src', src), 'utf8')
		.replace(/ width="\d+" height="\d+"/, ' width="100%" height="100%"');
	const html = `<!doctype html><html><head><style>${fontFaces}
		html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;}
		svg{display:block;}</style></head><body>${svg}</body></html>`;
	const page = path.join(tmp, 'page.html');
	fs.writeFileSync(page, html);

	const file = path.join(root, out);
	fs.mkdirSync(path.dirname(file), { recursive: true });
	execFileSync(
		chrome,
		[
			'--headless=new',
			'--disable-gpu',
			'--hide-scrollbars',
			'--force-device-scale-factor=1',
			'--allow-file-access-from-files',
			`--user-data-dir=${path.join(tmp, 'profile')}`,
			`--window-size=${width},${height}`,
			'--virtual-time-budget=3000',
			`--screenshot=${file}`,
			`file://${page}`,
		],
		{ stdio: 'ignore' }
	);
	// eslint-disable-next-line no-console
	console.log(`${out} (${width} x ${height})`);
}

fs.copyFileSync(
	path.join(root, 'design/src/icon.svg'),
	path.join(root, '.wordpress-org/icon.svg')
);
fs.rmSync(tmp, { recursive: true, force: true });
