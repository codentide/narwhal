import * as rendererI18n from '@/i18n/i18n'

// Shared by fork-only label modules; upstream catalogs are generated, so these switch on the UI language.
export function uiLanguage(): string {
  // Sidebar tests mock this module with `translate` only; reading the instance there throws.
  try {
    return rendererI18n.i18n.language ?? 'en'
  } catch {
    return 'en'
  }
}
