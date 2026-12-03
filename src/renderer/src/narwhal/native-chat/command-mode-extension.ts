import { Extension, type TiptapEditorHTMLElement } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

/** Set on the editor while command mode is on; the chip and the theme read it. */
export const COMMAND_MODE_ATTRIBUTE = 'data-narwhal-command-mode'

// The first paragraph's text starts at 1; the bang is the range [1, 2].
const BANG_FROM = 1
const BANG_TO = 2
const commandModeKey = new PluginKey<boolean>('narwhalCommandMode')

function startsWithBang(doc: ProseMirrorNode): boolean {
  return doc.firstChild?.textContent.startsWith('!') === true
}

/**
 * Command mode: `!` + space at the start of the draft hides the `!` and turns the mode on.
 * The draft keeps its `!`, so sending stays what Claude Code expects (`!ls`). Deleting the
 * hidden `!` (Backspace at the start, or the chip) turns it off, as sending does.
 */
export const NarwhalCommandMode = Extension.create({
  name: 'narwhalCommandMode',
  addProseMirrorPlugins() {
    return [
      new Plugin<boolean>({
        key: commandModeKey,
        state: {
          init: () => false,
          apply: (tr, armed, _old, state) => {
            const meta: unknown = tr.getMeta(commandModeKey)
            const next = typeof meta === 'boolean' ? meta : armed
            return next && startsWithBang(state.doc)
          }
        },
        // `! ` at the start, typed or pasted: drop the space and arm.
        appendTransaction: (transactions, _old, state) => {
          if (!transactions.some((tr) => tr.docChanged) || commandModeKey.getState(state)) {
            return null
          }
          if (state.doc.firstChild?.textContent.startsWith('! ') !== true) {
            return null
          }
          return state.tr.delete(BANG_TO, BANG_TO + 1).setMeta(commandModeKey, true)
        },
        props: {
          attributes: (state): Record<string, string> =>
            commandModeKey.getState(state) ? { [COMMAND_MODE_ATTRIBUTE]: '' } : {},
          decorations: (state) =>
            commandModeKey.getState(state)
              ? DecorationSet.create(state.doc, [
                  Decoration.inline(BANG_FROM, BANG_TO, { class: 'narwhal-command-bang' })
                ])
              : null
        }
      })
    ]
  }
})

function isEditorHost(element: HTMLElement): element is TiptapEditorHTMLElement {
  return 'editor' in element
}

/** Leaves command mode on the editor `element` belongs to, removing the hidden `!`. */
export function exitCommandMode(editorElement: HTMLElement): void {
  if (isEditorHost(editorElement)) {
    editorElement.editor?.commands.deleteRange({ from: BANG_FROM, to: BANG_TO })
  }
  editorElement.focus()
}
