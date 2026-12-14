// Render several frames of one composition from a single bundle (3D-safe settings). From the repo root:
//   node tools/frames.mjs <CompositionId> <outDir> <frame> [frame ...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync} from 'node:fs';
import path from 'node:path';
const [id, outDir, ...frames] = process.argv.slice(2);
mkdirSync(outDir, {recursive: true});
const browserExecutable = existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: path.join(process.cwd(), 'src/index.ts'), publicDir: path.join(process.cwd(), 'public')});
const composition = await selectComposition({serveUrl, id, chromiumOptions, browserExecutable});
for (const fr of frames) {
  const t = Date.now();
  await renderStill({serveUrl, composition, frame: Number(fr), output: path.join(outDir, `f${String(fr).padStart(4, '0')}.png`), imageFormat: 'png', chromiumOptions, browserExecutable, timeoutInMilliseconds: 180000});
  console.log(fr, ((Date.now() - t) / 1000).toFixed(1) + 's');
}
