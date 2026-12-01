# LAYOUT

ARTEFACT's chainstay layout tool. Top view, BB to the right. Pick dropouts, axle spacing, tire, drivetrain and BB shell, design a chainstay between the clearances, and print it 1:1 as a PDF.

Copyright 2026 ARTEFACT. All rights reserved. Private repository.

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

## Accounts and saved designs (prototype, `accounts` branch)

- `account.js` adds a "My designs" panel: name a design, save it, open it later, delete it.
- With no backend set, designs are kept in the browser. This is how `dist/index.html` is built by default.
- With a Supabase project, saving asks for an email sign-in link (no password) and designs are stored against that account. Using the tool never needs a sign-in.
- Pro access is the `pro` flag in the `profiles` table, set by hand. It only shows a PRO badge for now.
- Set up: run `supabase/schema.sql` once in the project's SQL editor, then build with
  `LAYOUT_CLOUD_URL=... LAYOUT_CLOUD_KEY=... python3 build.py`. Use the publishable key, never the secret one.
- The Shopify build leaves accounts out, so the live page is unchanged.
- Tested against a stand-in backend only. The real sign-in and database calls are not yet tested.
