=== SNKKY Precision Grid Gallery ===
Contributors: sankakuya00
Tags: gallery, grid, image block, lightbox, image grid
Requires at least: 6.3
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.7.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A lightweight grid container block for image galleries. Up to 6 columns,
aspect ratio presets, adjustable spacing and a built-in lightbox.

== Description ==

SNKKY Precision Grid Gallery adds a single, purpose-built block that turns a set of
images into a tidy, responsive gallery.

* Up to 6 columns, with an optional "stack vertically on mobile" mode.
* 7 aspect ratio presets: 16:9, 5:3, 3:2, 4:3, 1:1, 4:5 and 3:4.
* Adjustable spacing between images (0-100 px).
* Built-in lightbox with keyboard, touch and screen reader support.
* No settings, no accounts, no external requests. Everything stays on
  your site.

**Usage**

1. Add a SNKKY Precision Grid Gallery block to a post or page.
2. Click "Add image" to select up to 20 images from your media library.
3. Choose the columns, aspect ratio and spacing in the block sidebar.

== Installation ==

1. In wp-admin, go to Plugins > Add New and search for "SNKKY Precision Grid Gallery".
2. Click "Install Now", then "Activate"
3. Add a SNKKY Precision Grid Gallery block to any post or page, then click "Add image"

**Development / Build instructions (for reviewers)**

The plugin ships with the original (unminified) JavaScript and CSS files.
To regenerate the minified assets you would normally run the `build.sh` script, which:

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
# JS: terser (compress + mangle)
npx -y terser assets/js/precision-grid-editor.js   --compress --mangle -o assets/js/precision-grid-editor.min.js
npx -y terser assets/js/precision-grid-frontend.js --compress --mangle -o assets/js/precision-grid-frontend.min.js
# CSS: clean-css (full minification)
npx -y clean-css-cli -o assets/css/precision-grid-editor.min.css   assets/css/precision-grid-editor.css
npx -y clean-css-cli -o assets/css/precision-grid-frontend.min.css assets/css/precision-grid-frontend.css
```

Because executable scripts are not allowed in the plugin package, the script itself is **not** included in the ZIP.
Reviewers can copy the above commands into a local `build.sh` (or run them manually) on a machine with Node.js (>=14) installed.

== Frequently asked questions ==

**How many images can a grid hold?**
Up to 20 images.

**How many columns can I use?**
Between 1 and 6.

**Which image types are supported?**
Any image type supported by the WordPress media library (JPG, PNG, GIF, WebP).

**Can I use SVG images?**
The plugin can display SVG files **if they are already present in the media library**. However, WordPress does **not allow SVG uploads by default**. To use SVGs you must enable them yourself, for example by:

- Adding a code snippet that filters `upload_mimes` to allow the `svg` MIME type, **or**
- Installing a trusted third‑party plugin that safely enables SVG uploads.

The plugin itself does not provide any functionality to enable SVG uploads, nor does it modify WordPress core settings.

== Screenshots ==

1. The SNKKY Precision Grid Gallery block in the block editor with the "Add image" placeholder and the sidebar settings (columns, aspect ratio, spacing).
2. The gallery on the front end with images in a responsive grid.

== Changelog ==

= 1.7.0 =
* Initial release.
