# Karson Sun — Prism

Run `sh build.sh && npx --yes serve@14.2.4 dist --listen tcp://localhost:8190` locally. Visit `http://localhost:8190/`. Move the cursor across the white hero to reveal colour. No API or key required.

The WebGL solver in fluid.js adapts Pavel Dobryakov's MIT-licensed [WebGL Fluid Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation). See LICENSE-fluid. Inter, Manrope and Newsreader are distributed with their OFL notices in assets. Product screenshots are from Karson's team-project showcase copies.

## Graduate portfolio preview

The case studies are static pages in `work/`. Their architecture controls describe the team applications. The homepage card draw is a local example and does not contact a model. The meal comparison pairs an illustrative fridge image with a generated cover from the recorded Tavöla session. The Pinkbook covers use the showcase journal's sample photography.

Use the print action on `profile.html` for a one-page résumé. Check education, grades, personal contributions and source links before publishing. Run `sh build.sh` again after edits. Serve only `dist/` so that deployment configuration stays private.

### Walkthrough playback check

Serve MP4 files with byte ranges enabled. A request with `Range: bytes=0-99` should return HTTP 206 and a Content-Range header. From a fresh tab, open the final chapter of each case study before playing the video. Tavöla should start near 0:19, ArcanaVerse near 0:16 and Pinkbook near 0:05. Collapse the walkthrough and verify playback pauses.
