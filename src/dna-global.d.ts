// The renderer's global build (media/dna-render.global.js, from ruinosus/dna npm/dna-render; game Kinds only from a local file named by dna.gameKinds).
type DnaResult = { ok: boolean; kind?: string; html: string; errors: { line: number; msg: string }[] }
type DnaCheck = { doc?: { kind: string; metadata: { name: string }; spec: any }; kind?: string; errors: { line: number; msg: string }[] }
interface Window { DNA: { render(text: string, o?: { file?: string }): DnaResult; check(text: string, o?: { file?: string }): DnaCheck; slides(blocks: { title: string; text: string }[]): { title: string; html: string; lit?: [string, number]; note?: string }[] } }
