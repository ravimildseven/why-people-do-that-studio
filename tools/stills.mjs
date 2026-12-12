// usage: node stills.mjs <compId> <scale> <outdir> <frame...>  (one bundle, many stills)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [comp, scale, outdir, ...frames] = process.argv.slice(2);
const root = process.cwd();
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const composition = await selectComposition({serveUrl, id: comp, chromiumOptions: {gl: 'swangle'}, browserExecutable: '/opt/pw-browsers/chromium'});
for (const fr of frames) {
  const t = Date.now();
  await renderStill({serveUrl, composition, frame: Number(fr), output: path.join(outdir, `f${String(fr).padStart(4, '0')}.png`), scale: Number(scale), chromiumOptions: {gl: 'swangle'}, browserExecutable: '/opt/pw-browsers/chromium', timeoutInMilliseconds: 180000});
  console.log(fr, ((Date.now() - t) / 1000).toFixed(1) + 's');
}
