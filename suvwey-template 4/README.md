# Suvwey. — editable website template

A responsive, single-page HTML/CSS/JavaScript starter inspired by the supplied desktop and mobile references. The website is real markup and styles; text is not baked into the artwork.

## Run locally

1. Unzip the folder.
2. Open `index.html` in a browser. For best results, use a local server (for example VS Code Live Server).
3. Edit `content.js` to change headings, labels, services, statistics, project cards, email address and social labels.
4. Edit `style.css` to change layout, colors, typography and responsive breakpoints.
5. Replace the SVG files in `assets/` with your own images if desired. Keep the same filenames or update the paths in `content.js`.

## Files

- `index.html` — semantic page structure and section layout.
- `style.css` — visual system, desktop/tablet/mobile responsive layouts, transitions.
- `script.js` — content rendering, mobile navigation and reveal-on-scroll effects.
- `content.js` — editable website copy and repeatable section data.
- `assets/` — standalone SVG illustrations with no baked-in headings or page copy.

## Notes

- The hero is composed with live HTML/CSS and a separate chrome-sculpture SVG asset. The mobile layout reflows the same content into a portrait composition.
- The project artwork is illustrative placeholder art and can be replaced with final project photography/renders.
- Google Fonts are loaded remotely; system fallbacks are included.
- No framework, build step, or package installation is required.
