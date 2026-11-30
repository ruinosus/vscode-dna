// The slides' script inside the «DNA: Present» panel (bundled as media/present.global.js, after media/dna-render.global.js).
// Each ```dna block gives the whole drawing first, then one slide per item its Kind tells (a Table's rows, a phase…):
// the same drawing with that item lit and told below (DNA.slides). A text the renderer refuses is one slide with its lines to fix.
declare function acquireVsCodeApi(): { postMessage(m: unknown): void }
const vscode = acquireVsCodeApi()
const $ = (id: string) => document.getElementById(id)!
type Slide = { title: string; html: string; lit?: [string, number]; note?: string }
let slides: Slide[] = []
let at = 0

const build = (blocks: { title: string; text: string }[]): Slide[] => window.DNA.slides(blocks)

function show() {
  at = Math.max(0, Math.min(at, slides.length - 1))
  const s = slides[at]
  const el = $('slide')
  el.innerHTML = s ? s.html : '<p>No ```dna block in this file.</p>'
  if (s?.title) { const h = document.createElement('h1'); h.textContent = s.title; el.prepend(h) }
  if (s?.lit) {
    el.classList.add('dna-stepping')
    el.querySelectorAll(s.lit[0])[s.lit[1]]?.classList.add('dna-lit')
    const p = document.createElement('p'); p.className = 'dna-note'; p.textContent = s.note ?? ''; el.append(p)
  } else el.classList.remove('dna-stepping')
  $('count').textContent = slides.length ? `${at + 1} / ${slides.length}` : ''
}

window.addEventListener('message', (e) => { slides = build(e.data.slides); show() })
window.addEventListener('keydown', (e) => {
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { at++; show() }
  if (['ArrowLeft', 'PageUp'].includes(e.key)) { at--; show() }
})
$('prev').onclick = () => { at--; show() }
$('next').onclick = () => { at++; show() }
vscode.postMessage('ready')
