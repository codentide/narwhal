import { useEffect } from 'react'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import { shortcutPlatform } from '@/app-shell/chrome/app-window-chrome'
import { getKeybindingContext } from '@/lib/app-commands/app-command-handlers'
import { keybindingMatchesAction } from '../../../../shared/keybindings/matching'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'

function isWithoutSpaces(): boolean {
  return useNarwhalSpacesStore.getState().order.length === 0
}

// Own listener: upstream's dispatcher only runs a fixed list of handler ids, so a new Map entry never fires.
export function useNarwhalSpaceShortcut(): void {
  const keybindings = useAppStoreKey('keybindings')
  const terminalShortcutPolicy = useAppStoreKey('settings', (s) => s?.terminalShortcutPolicy)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      // Without spaces, cycling would reset a hand-set project filter to "All".
      if (event.repeat || event.isComposing || event.defaultPrevented || isWithoutSpaces()) {
        return
      }
      const matches = keybindingMatchesAction(
        'narwhal.spaces.cycle',
        event,
        shortcutPlatform,
        keybindings,
        { context: getKeybindingContext(event.target), terminalShortcutPolicy }
      )
      if (!matches) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
      useNarwhalSpacesStore.getState().cycleSpace()
    }
    // Capture phase: the terminal consumes keydown before it bubbles to window.
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [keybindings, terminalShortcutPolicy])
}
