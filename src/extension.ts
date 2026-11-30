// DNA for VS Code: in the Markdown preview, ```visual-explainer (the text syntax or JSON) and ```visual-explainer-mermaid
// (a Mermaid diagram) fences — and ```chalk-talk / ```chalk-mermaid from before — become explainers that draw themselves.
// The fences become blocks here (@ruinosus/visual-explainer/markdown, for VS Code's
// markdown-it); the preview's script (media/mount.global.js) turns the blocks into explainers. Nothing goes over the network.
// ```dna fences (DNA notation: apiVersion/kind/metadata/spec) become blocks too, drawn by media/dna.global.js per Kind;
// «DNA: Present» shows them as slides. DNA's own Kinds and a team's declared ones are drawn; the game Kinds come from a
// local keepforge install named by the setting dna.gameKinds (src/game-kinds.ts).
import * as vscode from 'vscode'
import { markdownItVisualExplainer } from '@ruinosus/visual-explainer/markdown'
import { dnaBlockHtml, isDnaFence } from './blocks'
import { present } from './present'
import { syncGameKinds } from './game-kinds'

type Md = { renderer: { rules: Record<string, any> } }

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(vscode.commands.registerCommand('dna.present', () => present(context)))
  syncGameKinds(context)
  context.subscriptions.push(vscode.workspace.onDidChangeConfiguration((e) => {
    if (!e.affectsConfiguration('dna.gameKinds')) return
    syncGameKinds(context)
    vscode.commands.executeCommand('markdown.preview.refresh')
  }))
  return {
    extendMarkdownIt<T>(md: T): T {
      markdownItVisualExplainer(md)
      const r = (md as unknown as Md).renderer.rules
      const fence = r.fence
      r.fence = (tokens: any[], idx: number, ...rest: any[]) =>
        isDnaFence(tokens[idx].info) ? dnaBlockHtml(tokens[idx].content) : fence(tokens, idx, ...rest)
      return md
    },
  }
}
