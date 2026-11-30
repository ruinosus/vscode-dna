// The preview's script for ```dna blocks (bundled as media/dna.global.js, after media/dna-render.global.js): each block is checked against its Kind's schema
// and drawn by that Kind (the renderer dispatches: each Kind draws itself; a Kind it knows without a drawing says so; a text
// it refuses shows each line to fix). Runs again when VS Code updates the preview.

function drawAll() {
  for (const block of document.querySelectorAll<HTMLElement>('.dna-block:not([data-dna-done])')) {
    const src = block.querySelector('.dna-source')
    if (!src) continue
    block.dataset.dnaDone = '1'
    block.innerHTML = window.DNA.render(src.textContent ?? '').html
  }
}

window.addEventListener('vscode.markdown.updateContent', drawAll)
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', drawAll)
else drawAll()
