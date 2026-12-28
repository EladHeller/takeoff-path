# על גלגלים 🚲

A Hebrew, endless WebGL 2 cycling game. Follow the stars to steer around cars, cones and roadworks. Your best distance is saved locally on this device.

- Switch lanes with ← / →, A / D, a horizontal swipe or the onscreen arrows.
- Pause or resume with Escape or P. Use Enter to start or retry.
- The sound button controls generated sound effects.

## Development

Use Node 22 and run `npm ci`, then `npm run dev`. Run `npm test` to check route and collision logic. `npm run build` emits a static site with relative URLs in `dist/`.

## Deployment

Use GitHub Actions as the Pages source. The workflow tests and builds main, then publishes dist. After enabling Pages, the workflow can also be dispatched manually.

## Graphics

The rider, scenery and obstacles are original procedural meshes. The reference photo is not shipped. Street blocks wrap beyond the fog, static geometry is batched, and obstacle instances are recycled. The renderer caps pixel count and reduces resolution on sustained slow frames. Three.js is MIT licensed. Rubik is distributed under the SIL Open Font License.
