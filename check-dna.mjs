// Checks the ```dna side: the fences found in fixtures/dna.md (slides for «DNA: Present», titled by the heading above),
// the block a fence becomes in the preview, and that the renderer draws each Kind (Flow, Quest) and refuses with a line.
import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'

const out = await build({ entryPoints: ['src/blocks.ts'], bundle: true, format: 'esm', write: false })
const { dnaFences, dnaBlockHtml, isDnaFence } = await import('data:text/javascript,' + encodeURIComponent(out.outputFiles[0].text))

const blocks = dnaFences(readFileSync('fixtures/dna.md', 'utf8'))
assert.deepEqual(blocks.map((b) => b.title), ['A pescaria', 'A primeira cioba', 'Um texto com erro'])
assert.ok(isDnaFence('dna') && isDnaFence(' dna title') && !isDnaFence('dnax') && !isDnaFence('yaml'))
assert.equal(dnaBlockHtml('a: "<b>"'), '<div class="dna-block"><pre class="dna-source">a: &quot;&lt;b&gt;&quot;</pre></div>\n')

// the renderer's global build, as the preview loads it
const window = {}
const context = vm.createContext({ window, self: window, globalThis: window })
vm.runInContext(readFileSync('vendor/dna-render.global.js', 'utf8'), context)
vm.runInContext(readFileSync('vendor/dna-games.global.js', 'utf8'), context)
const [flow, quest, bad] = blocks.map((b) => window.DNA.render(b.text))
assert.ok(flow.ok && flow.kind === 'Flow' && flow.html.includes('<svg'), 'Flow draws: ' + JSON.stringify(flow.errors))
assert.ok(quest.ok && quest.kind === 'Quest' && quest.html.includes('dna-steps'), 'Quest draws')
assert.ok(!bad.ok && bad.errors.some((e) => e.line === 10), 'the wrong secs is refused at its line: ' + JSON.stringify(bad.errors))
assert.equal(window.DNA.check(blocks[0].text).doc.spec.phases.length, 6)
console.log('dna: ok (3 blocks; Flow and Quest drawn; the error at line 10)')
