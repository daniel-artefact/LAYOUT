# LAYOUT

Chainstay layout tool by NOT TO SCALE (nts.bike), an ARTEFACT LLC brand. Top view, BB to the right. Pick dropouts, axle spacing, tire, drivetrain and BB shell, design a chainstay between the clearances, and print it 1:1 as a PDF.

Copyright 2026 ARTEFACT LLC. All rights reserved. Private repository.

## Files

- `core.js`: parts libraries (drivetrains, tires, dropouts, stock stays, brake mounts), the geometry model and the PDF writer. No DOM.
- `app.js`: page wiring, control points, timelines, clearances and builder's checks.
- `template.html`: page shell and styles.
- `dropout_*.json`: dropout outlines taken from the ARTEFACT drawings.
- `shopify/`: the theme section and page template used on artefact.bike.

## Build

- `python3 build.py` writes `dist/index.html`, the single-file page.
- `python3 build_shopify.py v1` writes `dist/shopify/layout-v1.js`. Upload that file to Shopify Content > Files and paste its link into the LAYOUT section's Script URL setting. Paste an older link to roll back.
- `node test.js` runs the model checks.

## Known to be off

- ARTE UDH TW hood radius (22) is an estimate.
- ARTE UDH 26mm drive-side index face is placed 3.5 mm from the inside edge by assumption.
- Zona width taper is approximated.
- Reynolds stock stays: the drawings give no bend radius, so R230 is assumed. Bend directions and the dimple side are read from the drawings and not yet checked against real tubes.
- Reynolds round-oval-round oval height (26.3) is calculated, not from the drawing.
- Stock stay data comes from maker drawings, not measured tubes.

## Saved designs (`accounts` branch)

- `designs.js` adds a "My designs" panel. There are no accounts and no sign-in.
- **Save .bike file / Open .bike file**: one design as a file on the person's own computer. The file is JSON with a format version (`v`). When the design data changes shape, raise `BIKE_V` and add a step to `UPGRADES` in `designs.js` so older files still open.
- **Keep in this browser**: a short list of named designs in browser storage.
- The Shopify build leaves the panel out, so the live page is unchanged.
- An email sign-in version (Supabase) was built and removed on 2026-12-01; it is in this branch's history.

## v2: NOT TO SCALE dark mode (`v2-nts-dark` branch, 2026-12-02)

- Built on `accounts`, so it includes .bike saving. This is the build that goes to nts.bike (`nottoscale` repo, `public/tools/layout/index.html`).
- "Toner" ground from the NTS style guide: ink ground `#141414`, paper lines `#E7E5E1`. Type is Michroma (headings), Libre Franklin (reading), Share Tech Mono (data, labels, buttons).
- Green acts (`#44695C`, primary button), blue informs (`#8DB0DA` on dark: labels, tire lines). Control points keep the original rust `#C46B4E` on purpose: green reads as "good" and would be confused with the check colors.
- AutoCAD nods: crosshair cursor on the drawing, X/Y axis icon, and a status line with the worst crank arm, chainring, BB edge and hood numbers plus the cursor position in mm.
- Not built: the MODEL / SHEET tabs from the mockup.
- The Shopify bundle (`build_shopify.py`) has not been rebuilt or checked in this style; artefact.bike still runs v1.
