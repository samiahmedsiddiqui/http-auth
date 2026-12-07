/**
 * Generate the brand images as SVG sources in design/src.
 * Run with `node design/assets.mjs`, then `node design/export.mjs` for PNGs.
 */
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(path.dirname(new URL(import.meta.url).pathname), 'src');
fs.mkdirSync(dir, { recursive: true });

const NAVY = '#0F1D38';
const DARK_BLUE = '#214796';
const TEAL = '#00B6D8';

export const NAME = 'HTTP Auth';
export const TAGLINE = ['Password-protect admin,', 'staging and dev sites'];
export const DESCRIPTION = [
	'Password-protect WordPress admin',
	'pages, staging and dev sites.',
];

// Padlock drawn on a 256 x 256 grid, centred at (128, 130).
function padlock(x, y, size) {
	const s = size / 256;
	return `<g transform="translate(${x} ${y}) scale(${s})">
		<path d="M88 114V86a40 40 0 0 1 80 0v28" fill="none" stroke="#FFFFFF" stroke-width="22" stroke-linecap="round"/>
		<rect x="58" y="112" width="140" height="104" rx="18" fill="#FFFFFF"/>
		<circle cx="128" cy="152" r="15" fill="${TEAL}"/>
		<rect x="121" y="156" width="14" height="32" rx="7" fill="${TEAL}"/>
	</g>`;
}

function background(width, height, rings) {
	const ringSvg = rings
		.map(
			([cx, cy, r, w]) =>
				`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${TEAL}" stroke-opacity="0.18" stroke-width="${w}"/>`
		)
		.join('');
	return `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="0.3">
		<stop offset="0" stop-color="${NAVY}"/><stop offset="1" stop-color="${DARK_BLUE}"/>
	</linearGradient></defs>
	<rect width="${width}" height="${height}" fill="url(#bg)"/>${ringSvg}`;
}

function svg(width, height, body) {
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>\n`;
}

function text(lines, x, y, size, lineHeight, anchor, family, opacity = 1) {
	return lines
		.map(
			(line, i) =>
				`<text x="${x}" y="${y + i * lineHeight}" font-family="${family}" font-size="${size}" fill="#FFFFFF" fill-opacity="${opacity}" text-anchor="${anchor}">${line}</text>`
		)
		.join('');
}

// Icon: solid navy, no text, symbol about 55% wide.
const icon = svg(
	256,
	256,
	`<rect width="256" height="256" fill="${NAVY}"/>${padlock(0, 0, 256)}`
);

// WordPress.org banner, 1544 x 500, text on the left (right for RTL).
function banner(rtl) {
	const w = 1544;
	const h = 500;
	const symbolX = rtl ? 120 : w - 120 - 340;
	const cx = symbolX + 170;
	const textX = rtl ? w - 96 : 96;
	const anchor = rtl ? 'end' : 'start';
	return svg(
		w,
		h,
		background(w, h, [
			[cx, 250, 230, 40],
			[cx, 250, 330, 24],
		]) +
			padlock(symbolX, 80, 340) +
			text([NAME], textX, 170, 38, 0, anchor, 'Alata') +
			text(TAGLINE, textX, 262, 74, 92, anchor, 'Alata')
	);
}

// GitHub social preview, 1280 x 640.
const social = svg(
	1280,
	640,
	background(1280, 640, [
		[1000, 320, 240, 40],
		[1000, 320, 340, 24],
	]) +
		padlock(830, 150, 340) +
		text([NAME], 100, 290, 84, 0, 'start', 'Alata') +
		text(DESCRIPTION, 100, 370, 34, 50, 'start', 'Roboto Slab', 0.85)
);

// GitHub README banner, 1280 x 320, name only.
const readme = svg(
	1280,
	320,
	background(1280, 320, [[1090, 160, 190, 32]]) +
		padlock(960, 30, 260) +
		text([NAME], 80, 185, 70, 0, 'start', 'Alata')
);

const files = {
	'icon.svg': icon,
	'banner-1544x500.svg': banner(false),
	'banner-1544x500-rtl.svg': banner(true),
	'social-preview.svg': social,
	'readme-banner.svg': readme,
};

for (const [file, content] of Object.entries(files)) {
	fs.writeFileSync(path.join(dir, file), content);
	// eslint-disable-next-line no-console
	console.log(`design/src/${file}`);
}
