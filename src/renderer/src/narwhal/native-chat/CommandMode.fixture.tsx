import { useState } from 'react'
import { defineFixture } from '../../component-fixtures/component-fixture'
import { nativeChatAppearanceStyle } from '@/components/native-chat/appearance/native-chat-appearance-style'
import { NativeChatComposerField } from '@/components/native-chat/composer/editor/NativeChatComposerField'

const noop = (): void => {}
const ime = { isComposing: () => false, ownsKeyDown: () => false, reset: noop, setComposing: noop }
const paint = (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))

function Composer(): React.JSX.Element {
  const [draft, setDraft] = useState('')
  return (
    <div
      data-native-chat-root=""
      className="native-chat-appearance flex flex-col justify-end gap-2 bg-chat-canvas py-3"
      style={nativeChatAppearanceStyle({})}
    >
      <p data-fixture-draft className="px-4 font-mono text-xs text-chat-foreground-faint">
        draft: {JSON.stringify(draft)}
      </p>
      <NativeChatComposerField
        draftScopeKey="fixture:command-mode"
        textareaRef={{ current: null }}
        draft={draft}
        disabled={false}
        hasPty
        canSend
        autocomplete={{ mode: 'none' }}
        mentionFiles={{ files: [], loading: false, failed: false }}
        activeSuggestion={0}
        notices={[]}
        imageAttachments={[]}
        sendButtonDisabled={draft === ''}
        isWorking={false}
        hasDraft={draft !== ''}
        attachDisabled={false}
        dictationDisabled={false}
        isDictating={false}
        isDictationHoldMode={false}
        imeEnterGesture={ime}
        onDraftChange={(value) => setDraft(value)}
        onTextareaSelect={noop}
        onKeyDown={noop}
        onImeSettled={noop}
        onPaste={noop}
        pickerListboxId="fixture-command-mode-picker"
        onChoosePickerItem={noop}
        onRetrySkills={noop}
        onChooseMentionFile={noop}
        onRemoveImageAttachment={noop}
        onAttach={noop}
        onDictationToggle={noop}
        onDictationHoldStart={noop}
        onDictationHoldEnd={noop}
        onSend={noop}
        sessionOptionsSurface={null}
        sessionOptionsSnapshot={[]}
      />
    </div>
  )
}

async function type(frame: HTMLElement, text: string): Promise<void> {
  const editor = frame.querySelector<HTMLElement>('[data-native-chat-prompt-editor]')
  editor?.focus()
  for (const char of text) {
    document.execCommand('insertText', false, char)
    await paint()
  }
}

function commandFixture(steps: (frame: HTMLElement) => Promise<void>) {
  return defineFixture({
    width: 520,
    render: () => <Composer />,
    interact: async (frame: HTMLElement) => {
      await steps(frame)
      await paint()
    }
  })
}

export const entered = commandFixture((frame) => type(frame, '! pnpm test'))
export const bangWithoutSpace = commandFixture((frame) => type(frame, '!ls'))
export const leftByChip = commandFixture(async (frame) => {
  await type(frame, '! ')
  frame.querySelector<HTMLElement>('[data-narwhal-command-chip] button')?.click()
  await paint()
  await type(frame, 'hola')
})
export const leftByBackspace = commandFixture(async (frame) => {
  await type(frame, '! ')
  frame
    .querySelector('[data-native-chat-prompt-editor]')
    ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }))
  await paint()
})
