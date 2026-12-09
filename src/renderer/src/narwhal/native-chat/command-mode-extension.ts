import { Extension, type TiptapEditorHTMLElement } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

/** Set on the editor while command mode is on; the chip and the theme read it. */
export const COMMAND_MODE_ATTRIBUTE = 'data-narwhal-command-mode'

// The first paragraph's text starts at 1; the hidden `! ` is the range [1, 3].
const MARKER_FROM = 1
const MARKER_TO = 3

/** The draft prefix that means command mode: `!` and a space, as typed. */
export const COMMAND_MODE_PREFIX = '! '

function inCommandMode(doc: ProseMirrorNode): boolean {
  return doc.firstChild?.textContent.startsWith(COMMAND_MODE_PREFIX) === true
}

/**
 * Command mode: `! ` at the start of the draft hides itself and turns the mode on. The draft
 * keeps it, so a plain `!ls` stays text and sending can tell a command apart. Backspace at
 * the start or the chip removes it, which turns the mode off, as sending does.
 */
export const NarwhalCommandMode = Extension.create({
  name: 'narwhalCommandMode',
  addKeyboardShortcuts() {
    return {
      Backspace: ({ editor }) => {
        const { empty, from } = editor.state.selection
        if (!empty || from > MARKER_TO || !inCommandMode(editor.state.doc)) {
          return false
        }
        return editor.commands.deleteRange({ from: MARKER_FROM, to: MARKER_TO })
      }
    }
  },
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('narwhalCommandMode'),
        props: {
          attributes: (state): Record<string, string> =>
            inCommandMode(state.doc) ? { [COMMAND_MODE_ATTRIBUTE]: '' } : {},
          decorations: (state) =>
            inCommandMode(state.doc)
              ? DecorationSet.create(state.doc, [
                  Decoration.inline(MARKER_FROM, MARKER_TO, { class: 'narwhal-command-bang' })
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

/** Leaves command mode on the editor `element` belongs to, removing the hidden `! `. */
export function exitCommandMode(editorElement: HTMLElement): void {
  if (isEditorHost(editorElement)) {
    editorElement.editor?.commands.deleteRange({ from: MARKER_FROM, to: MARKER_TO })
  }
  editorElement.focus()
}
