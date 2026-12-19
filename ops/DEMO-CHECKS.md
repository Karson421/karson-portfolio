# Demo acceptance checks

Run these checks with test databases and no paid provider keys. Use HTTPS and separate browser profiles for the two visitors. Tabs in the same profile normally share cookies.

## Tavöla

- Use Node 22 LTS or a compatible current Node release. From frontend run npm ci, npm run typecheck and npm run build:web. The web script prepares the catalogue and local MediaPipe files. Use npm run web for development.
- From backend run dotnet test tests/API.Tests/Overcooked.API.Tests.csproj. The local-demo.sh launcher uses a dedicated larder_preview PostgreSQL database. Production requires Larder__SeedCatalogue=true and the catalogue file. Set EXPO_PUBLIC_API_URL to the HTTPS backend for a release on a physical phone. A web deployment uses the same origin by default.
- A fresh showcase visitor should see five planned meals across four Auckland dates, four favourites and ten groceries. Four are purchased. Mark the mushrooms as purchased, reload and verify five purchased. The other visitor must still see four. Removing or clearing a list must survive reload.
- Local preview retains earlier plans and fills empty lists once. A new production guest gets a separate kitchen. Check Account → Saved recipes, open Chicken à la King and press Start.
- Choose Hand gestures on the web, or the hand button on iOS. One raised index finger advances one step. Index and middle return one step. Hold for several seconds to check it fires once. Lower the hand before repeating. Check first and last step boundaries. Disable capture, deny camera permission and check that manual navigation stays usable. Test iOS camera on a physical phone. Native recognition currently loads MediaPipe from jsDelivr. Web recognition uses the local /hands/ assets.
- Exclude camera frames from logs. Keep microphone off for gesture control.

## Pinkbook

- From backend run node --test. With SEED_SHOWCASE=true in the showcase stack, check 22 public stories and at least three comments and four likes per seeded story on a fresh database. Counts include fictional activity. Do not enable showcase seeding on a live editorial database.
- Sign in with the writer demo in two profiles. Each guest receives three starter posts with independent IDs. Starter copies are omitted from Explore. They are examples of published work, not private drafts. The local development showcase writer owns eight stories.
- Verify that creating, commenting, liking and deleting a test post works and does not remove the second visitor’s content. Check that a restart does not duplicate seeded comments.

## ArcanaVerse and portfolio

- Run dotnet test backend.sln from backend and npm run vitest -- run from frontend. A fresh showcase sign-in should show a sample profile, a daily colour, number and advice without a provider call. Paid readings and external sign-in require separate credentials.
- Verify the portfolio with sh build.sh and inspect the three case studies, GitHub links and video chapters. Validate compose.yaml using docker compose config -q with throwaway secrets, validate Caddyfile and run check.sh against the actual stack before publishing.
