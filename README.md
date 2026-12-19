# Karson Sun · Graduate Software Engineer

[Portfolio](https://karson421.github.io/karson-portfolio/) · [Résumé](https://karson421.github.io/karson-portfolio/profile.html)

Explore three university team projects through live applications, interactive case studies and code examples.

| Live application | Technology | Explore |
| --- | --- | --- |
| [Tavöla](https://tavola-20-89-97-249.sslip.io/) | React Native · Expo · TypeScript · ASP.NET Core 10 · PostgreSQL | [Case study](https://karson421.github.io/karson-portfolio/work/larder/) · [GitHub](https://github.com/Karson421/tavola) |
| [ArcanaVerse](https://arcanaverse-20-89-97-249.sslip.io/) | React · Vite · ASP.NET Core 10 · SQLite | [Case study](https://karson421.github.io/karson-portfolio/work/arcanaverse/) · [GitHub](https://github.com/Karson421/arcanaverse) |
| [Pinkbook](https://pinkbook-20-89-97-249.sslip.io/) | SvelteKit · Express · Node.js · SQLite | [Case study](https://karson421.github.io/karson-portfolio/work/pinkbook/) · [GitHub](https://github.com/Karson421/pinkbook) |

## How it runs

GitHub Pages serves the static portfolio. A push to `main` builds and publishes only `dist/`. The homepage interactions work without AI credentials.

The three applications share one Ubuntu VM on Azure. Caddy routes each hostname to its own frontend and API. PostgreSQL stores Tavöla data. Pinkbook and ArcanaVerse each have a separate SQLite database.

## Local preview

Run `sh build.sh && npx --yes serve@14.2.4 dist --listen tcp://localhost:8190` and open [localhost:8190](http://localhost:8190/). Rebuild after edits. Use the print action on the résumé page for a paper copy.

The WebGL effect adapts Pavel Dobryakov’s [WebGL Fluid Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation). See [LICENSE-fluid](LICENSE-fluid). Font licences are in assets.

## Walkthrough playback check

Serve MP4 files with byte ranges enabled. A request with `Range: bytes=0-99` should return HTTP 206 and a Content-Range header. From a fresh tab, open the final chapter of each case study before playing the video. Tavöla should start near 0:19, ArcanaVerse near 0:16 and Pinkbook near 0:05. Collapse the walkthrough and verify playback pauses.
