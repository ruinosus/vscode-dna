// Checks the ```dna side: the fences found in fixtures/dna.md (slides for «DNA: Present», titled by the heading above),
// the block a fence becomes in the preview, and that the renderer draws DNA's own Kinds (a Table, a declared Kind),
// refuses with a line, and cuts the slides. The extension carries no game Kind: with DNA_GAME_KINDS naming a local
// keepforge-dna.global.js (what the setting dna.gameKinds loads), a game Kind's block is drawn by it too.
import { build } from 'esbuild'
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'

// a block of a game Kind (keepforge's Flow): not in the extension, drawn only with a local keepforge install
const FLOW = 'apiVersion: github.com/ruinosus/keepforge/v1\nkind: Flow\nmetadata:\n  name: move\nspec:\n  title: A move\n  start: a\n  phases:\n    - {id: a, secs: 1, next: [b]}\n    - {id: b, secs: 2, end: true}\n'

const out = await build({ entryPoints: ['src/blocks.ts'], bundle: true, format: 'esm', write: false })
const { dnaFences, dnaBlockHtml, isDnaFence } = await import('data:text/javascript,' + encodeURIComponent(out.outputFiles[0].text))

const blocks = dnaFences(readFileSync('fixtures/dna.md', 'utf8'))
assert.deepEqual(blocks.map((b) => b.title), ['Project risks', 'A decision record', 'A text with an error'])
assert.ok(isDnaFence('dna') && isDnaFence(' dna title') && !isDnaFence('dnax') && !isDnaFence('yaml'))
assert.equal(dnaBlockHtml('a: "<b>"'), '<div class="dna-block"><pre class="dna-source">a: &quot;&lt;b&gt;&quot;</pre></div>\n')

// the renderer's global build, as the preview loads it
const renderer = () => {
  const window = {}
  const context = vm.createContext({ window, self: window, globalThis: window })
  vm.runInContext(readFileSync('vendor/dna-render.global.js', 'utf8'), context)
  return { window, context }
}
const { window } = renderer()
const [table, kind, bad] = blocks.map((b) => window.DNA.render(b.text))
assert.ok(table.ok && table.kind === 'Table' && table.html.includes('dna-rows'), 'the Table draws: ' + JSON.stringify(table.errors))
assert.ok(kind.ok && kind.kind === 'Kind', 'the declared Kind draws: ' + JSON.stringify(kind.errors))
assert.ok(!bad.ok && bad.errors.some((e) => e.line === 11), 'the impact above 5 is refused at its line: ' + JSON.stringify(bad.errors))
const slides = window.DNA.slides(blocks)
assert.equal(slides.length, 6, 'the slides: the Table and its 3 rows, the Kind, the refused text')
assert.ok(slides[1].lit && /^id: r1/.test(slides[1].note), 'a row is lit and told')
const games = window.DNA.render(FLOW)
assert.ok(!games.ok && games.errors.some((e) => /kind "Flow": unknown/.test(e.msg)), 'a game Kind is not in the extension')
console.log('dna: ok (3 blocks; a Table and a declared Kind drawn; the error at line 11; 6 slides; no game Kind inside)')

// with a local keepforge install: the game Kinds come from it
const local = process.env.DNA_GAME_KINDS
if (!local || !existsSync(local)) console.log('• DNA_GAME_KINDS not set: the game Kinds (dna.gameKinds) were not loaded')
else {
  const r = renderer()
  vm.runInContext(readFileSync(local, 'utf8'), r.context)
  const flow = r.window.DNA.render(FLOW)
  assert.ok(flow.ok && flow.kind === 'Flow' && flow.html.includes('<svg'), 'Flow draws: ' + JSON.stringify(flow.errors))
  console.log('dna: ok (with dna.gameKinds: a Flow drawn)')
}
