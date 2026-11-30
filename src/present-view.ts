// The slides' script inside the «DNA: Present» panel (bundled as media/present.global.js, after media/dna-render.global.js).
// Each ```dna block gives the whole drawing first, then one slide per Fluxo phase or Quest step: the same drawing with
// that phase or step lit and told below. A text the renderer refuses is one slide with its lines to fix.
declare function acquireVsCodeApi(): { postMessage(m: unknown): void }
const vscode = acquireVsCodeApi()
const $ = (id: string) => document.getElementById(id)!
type Slide = { title: string; html: string; lit?: [string, number]; note?: string }
let slides: Slide[] = []
let at = 0

// what each Kind tells, one slide per item: the items, the drawing's element that shows the n-th, and its line
const STEPS: Record<string, { items: (spec: any) => any[]; selector: string; say: (x: any, i: number) => string }> = {
  Fluxo: {
    items: (s) => s.phases, selector: '.dna-node',
    say: (p) => [p.id, `${p.secs} s`, p.input && `✋ ${p.input}`, p.camera && `🎥 ${p.camera.shot} · FOV ${p.camera.fov}`, p.end && 'end']
      .filter(Boolean).join(' · '),
  },
  Quest: {
    items: (s) => s.steps, selector: '.dna-steps li',
    say: (st, i) => `${i + 1}. ${st.goal} ${st.target}${st.count ? ' × ' + st.count : ''}`,
  },
}

function build(blocks: { title: string; text: string }[]): Slide[] {
  const out: Slide[] = []
  for (const b of blocks) {
    const { html } = window.DNA.render(b.text)
    out.push({ title: b.title, html })
    const { doc, errors } = window.DNA.check(b.text)
    const k = doc && !errors.length && STEPS[doc.kind]
    if (k) k.items(doc.spec).forEach((x, i) => out.push({ title: b.title, html, lit: [k.selector, i], note: k.say(x, i) }))
  }
  return out
}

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
