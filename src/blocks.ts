// A ```dna fence becomes a block that keeps its text; the preview's script (src/preview.ts) draws it by its Kind.
const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

export const isDnaFence = (info: string) => (info ?? '').trim().split(/\s+/)[0] === 'dna'

export const dnaBlockHtml = (text: string) =>
  `<div class="dna-block"><pre class="dna-source">${escape(text)}</pre></div>\n`

/** The ```dna blocks of a Markdown text, each with the last heading above it (the slide's title). */
export function dnaFences(markdown: string): { title: string; text: string }[] {
  const out: { title: string; text: string }[] = []
  let title = ''
  let open: string[] | null = null
  let fence = ''
  let dna = false
  for (const line of markdown.split('\n')) {
    if (open) {
      if (line.trim() === fence) { if (dna) out.push({ title, text: open.join('\n') }); open = null } else open.push(line)
      continue
    }
    const h = /^#{1,6}\s+(.*)$/.exec(line)
    if (h) title = h[1].trim()
    const f = /^\s*(`{3,}|~{3,})\s*(\S*)/.exec(line)
    if (f) { open = []; fence = f[1]; dna = isDnaFence(f[2]) }
  }
  return out
}
