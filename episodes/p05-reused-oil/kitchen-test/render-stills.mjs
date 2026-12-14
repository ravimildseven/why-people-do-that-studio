// Renders the kitchen set stills (one bundle, many stills). From the repo root:
//   node episodes/p05-reused-oil/kitchen-test/render-stills.mjs [compId ...]
// Geometry first: npx -y sculta-3d@0.4.7 eval --scene --out public/kitchen-test/kitchen.glb episodes/p05-reused-oil/kitchen-test/sculta/kitchen.sculta
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {existsSync} from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const ALL = ['Kitchen-Iso', 'Kitchen-Front', 'Kitchen-Side', 'Kitchen-Iso-Alpha', 'Kitchen-Overview-Alpha', 'Kitchen-Iso-Cast', 'Kitchen-Front-Cast'];
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
const browserExecutable = existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: path.join(here, 'index.ts'), publicDir: path.join(process.cwd(), 'public')});
for (const id of ids) {
  const t = Date.now();
  const composition = await selectComposition({serveUrl, id, chromiumOptions, browserExecutable});
  await renderStill({serveUrl, composition, output: path.join(here, 'stills', `${id}.png`), imageFormat: 'png', chromiumOptions, browserExecutable, timeoutInMilliseconds: 180000});
  console.log(id, ((Date.now() - t) / 1000).toFixed(1) + 's');
}
