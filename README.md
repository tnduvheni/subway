# SUVWEY — Dodger Blue Studio Website

A responsive digital-studio portfolio website inspired by the supplied LE LAB references.

## Run locally
Open `index.html` in a browser, or serve this folder with a local development server.

## Included
- Dodger Blue editorial art direction
- Floating portfolio collage with hover depth and pointer parallax
- Responsive navigation
- Scroll-reveal sections
- Services, selected work, studio statement and contact sections

All visual project tiles are built with HTML and CSS. Replace the concept mockups and sample copy with approved project assets and case studies before publishing.

## Contact form
The contact section is a three-step enquiry form with inline validation and a confirmation state. By default it composes an email in the visitor's mail app using the address `suvweyconsult@gmail.com`.

To send enquiries directly, set `data-endpoint` on `.contact-form` in `index.html` to a form handler URL (for example, a Formspree endpoint or a Cloudflare Worker). The form posts JSON and falls back to the email hand-off if the request fails.
