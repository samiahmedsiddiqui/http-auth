# Design

Sources for the plugin's brand images, following the TrunkCode Plugin Icon and Banner Spec. Not part of the plugin zip.

| Symbol | Accent |
|---|---|
| Padlock with a keyhole | Teal `#00B6D8` (keyhole only) |

No author or publisher name appears in the images.

```bash
node design/assets.mjs                      # write the SVG sources in design/src
node design/export.mjs ../brand-assets      # export PNGs with the brand fonts
```

Exports go to `.wordpress-org/` (icons and banners, deployed to WordPress.org `assets/` with the next release), `.github/assets/banner.png` (README) and `design/exports/social-preview.png` (upload in the repository's Settings > General > Social preview).
