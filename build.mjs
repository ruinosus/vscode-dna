// The extension (src/extension.ts with @ruinosus/visual-explainer/markdown, for VS Code's markdown-it) and the preview's script
// (visual-explainer's mount.global.js: the engine, its fonts and Mermaid, which turns the blocks into explainers) and its colours.
// DNA's renderer (vendor/dna-render.global.js, from ruinosus/dna's release: window.DNA) draws the
// ```dna blocks in the preview (src/preview.ts) and in «DNA: Present» (src/present-view.ts).
import { build } from 'esbuild'
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

await build({
  entryPoints: ['src/extension.ts'],
  bundle: true, format: 'cjs', platform: 'node', target: 'node18', minify: true,
  external: ['vscode'], outfile: 'dist/extension.js', logLevel: 'info',
})
for (const [entry, out] of [['src/preview.ts', 'media/dna.global.js'], ['src/present-view.ts', 'media/present.global.js']])
  await build({ entryPoints: [entry], bundle: true, format: 'iife', target: 'es2020', minify: true, outfile: out, logLevel: 'info' })
mkdirSync('media', { recursive: true })
copyFileSync(createRequire(import.meta.url).resolve('@ruinosus/visual-explainer/mount.global.js'), 'media/mount.global.js')
copyFileSync('vendor/dna-render.global.js', 'media/dna-render.global.js')
// no game Kind in the extension: media/dna-games.global.js is empty until dna.gameKinds names a local one
writeFileSync('media/dna-games.global.js', '// No game Kinds: set dna.gameKinds to a local keepforge-dna.global.js.\n')
copyFileSync('preview.css', 'media/preview.css')
copyFileSync('present.css', 'media/present.css')
