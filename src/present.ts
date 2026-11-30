// «DNA: Present»: the active file's DNA as slides, one per ```dna block of a Markdown file (titled by the heading above
// it), or the whole file for a .dna.yaml. ← → move, the slides follow the edits. Drawn by the same script as the preview.
import * as vscode from 'vscode'
import { dnaFences } from './blocks'

function slides(doc: vscode.TextDocument) {
  return doc.languageId === 'markdown' ? dnaFences(doc.getText()) : [{ title: '', text: doc.getText() }]
}

export function present(context: vscode.ExtensionContext) {
  const doc = vscode.window.activeTextEditor?.document
  if (!doc) return void vscode.window.showInformationMessage('DNA: open a Markdown file with ```dna blocks or a .dna.yaml file.')
  const media = vscode.Uri.joinPath(context.extensionUri, 'media')
  const panel = vscode.window.createWebviewPanel('dna.present', `Present: ${doc.fileName.split(/[\\/]/).pop()}`,
    vscode.ViewColumn.Beside, { enableScripts: true, localResourceRoots: [media] })
  const w = panel.webview
  const nonce = Math.random().toString(36).slice(2)
  w.html = `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${w.cspSource} 'unsafe-inline'; img-src ${w.cspSource} data:; script-src 'nonce-${nonce}'">
<link rel="stylesheet" href="${w.asWebviewUri(vscode.Uri.joinPath(media, 'present.css'))}"></head>
<body><main id="slide"></main><footer><button id="prev" aria-label="Previous">←</button><span id="count"></span><button id="next" aria-label="Next">→</button></footer>
<script nonce="${nonce}" src="${w.asWebviewUri(vscode.Uri.joinPath(media, 'dna-render.global.js'))}"></script>
<script nonce="${nonce}" src="${w.asWebviewUri(vscode.Uri.joinPath(media, 'dna-games.global.js'))}"></script>
<script nonce="${nonce}" src="${w.asWebviewUri(vscode.Uri.joinPath(media, 'present.global.js'))}"></script></body></html>`
  const send = () => w.postMessage({ slides: slides(doc) })
  w.onDidReceiveMessage((m) => m === 'ready' && send(), null, context.subscriptions)
  const sub = vscode.workspace.onDidChangeTextDocument((e) => e.document === doc && send())
  panel.onDidDispose(() => sub.dispose())
}
