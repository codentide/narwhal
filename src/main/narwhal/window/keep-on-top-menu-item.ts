import { BrowserWindow, type Menu } from 'electron'
import { mainI18n } from '../../i18n/main-i18n'

const KEEP_ON_TOP_ID = 'narwhal.keepWindowOnTop'

// Not read from isAlwaysOnTop(): upstream raises a window that way for an instant while focusing it.
const pinnedWindows = new WeakSet<BrowserWindow>()

function isFocusedWindowPinned(): boolean {
  const focused = BrowserWindow.getFocusedWindow()
  return focused !== null && pinnedWindows.has(focused)
}

function toggleFocusedWindow(item: Electron.MenuItem): void {
  const focused = BrowserWindow.getFocusedWindow()
  if (focused) {
    const pin = !pinnedWindows.has(focused)
    focused.setAlwaysOnTop(pin)
    if (pin) {
      pinnedWindows.add(focused)
    } else {
      pinnedWindows.delete(focused)
    }
  }
  // Electron already flipped the checkmark, even with no window to pin.
  item.checked = isFocusedWindowPinned()
}

/** Window menu checkbox that keeps the focused window above other apps until it closes. */
export function keepOnTopMenuItem(): Electron.MenuItemConstructorOptions {
  return {
    id: KEEP_ON_TOP_ID,
    label: mainI18n.language?.startsWith('es') ? 'Mantener encima' : 'Keep on Top',
    type: 'checkbox',
    checked: isFocusedWindowPinned(),
    click: toggleFocusedWindow
  }
}

/** Each window has its own pin, so the checkmark follows focus. */
export function syncKeepOnTopMenuItem(menu: Menu): void {
  const item = menu.getMenuItemById(KEEP_ON_TOP_ID)
  if (item) {
    item.checked = isFocusedWindowPinned()
  }
}
