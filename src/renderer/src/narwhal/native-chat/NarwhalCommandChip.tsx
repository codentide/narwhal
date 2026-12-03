import { useEffect, useRef, useState } from 'react'
import { SquareTerminal } from 'lucide-react'
import { NativeChatComposerModeChip } from '@/components/native-chat/composer/controls/NativeChatComposerModeChip'
import { COMMAND_MODE_ATTRIBUTE, exitCommandMode } from './command-mode-extension'
import { commandModeText } from './command-mode-text'

const EDITOR_SELECTOR = '[data-native-chat-prompt-editor]'

/** The composer's "Command" chip, shown while its editor is in command mode; clicking it leaves the mode. */
export function NarwhalCommandChip(): React.JSX.Element {
  const anchor = useRef<HTMLSpanElement>(null)
  const [editor, setEditor] = useState<HTMLElement | null>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const element = anchor.current
      ?.closest('[data-composer-field]')
      ?.querySelector<HTMLElement>(EDITOR_SELECTOR)
    if (!element) {
      return
    }
    setEditor(element)
    const sync = (): void => setActive(element.hasAttribute(COMMAND_MODE_ATTRIBUTE))
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(element, { attributes: true, attributeFilter: [COMMAND_MODE_ATTRIBUTE] })
    return () => observer.disconnect()
  }, [])

  return (
    <span ref={anchor} className="contents">
      {active && editor ? (
        <span data-narwhal-command-chip="" className="contents">
          <NativeChatComposerModeChip
            icon={SquareTerminal}
            label={commandModeText('label')}
            exitLabel={commandModeText('exit')}
            onExit={() => exitCommandMode(editor)}
          />
        </span>
      ) : null}
    </span>
  )
}
