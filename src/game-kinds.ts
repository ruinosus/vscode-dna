// The game Kinds are not in this extension: it stays neutral and draws DNA's own Kinds and the ones a team declares.
// The setting dna.gameKinds names a local keepforge-dna.global.js (from a keepforge install on this machine); it is
// copied over media/dna-games.global.js, which the preview and «DNA: Present» load after the renderer. Empty otherwise.
import * as vscode from 'vscode'
import { copyFileSync, existsSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

export const NO_GAME_KINDS = '// No game Kinds: set dna.gameKinds to a local keepforge-dna.global.js.\n'

export function syncGameKinds(context: vscode.ExtensionContext) {
  const target = join(context.extensionUri.fsPath, 'media', 'dna-games.global.js')
  const path = vscode.workspace.getConfiguration('dna').get<string>('gameKinds', '').trim().replace(/^~(?=$|[\\/])/, homedir())
  try {
    if (path && existsSync(path)) return copyFileSync(path, target)
    writeFileSync(target, NO_GAME_KINDS)
    if (path) vscode.window.showWarningMessage(`DNA: dna.gameKinds names ${path}, which is not there.`)
  } catch (e) {
    vscode.window.showWarningMessage(`DNA: the game Kinds could not be loaded (${(e as Error).message}).`)
  }
}
