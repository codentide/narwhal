import * as rendererI18n from '@/i18n/i18n'

const TEXT = {
  label: { es: 'Comando', en: 'Command' },
  exit: { es: 'Salir del modo comando', en: 'Leave command mode' }
} as const

export function commandModeText(key: keyof typeof TEXT): string {
  // Tests that mock the i18n module may not provide the instance.
  try {
    return rendererI18n.i18n.language?.startsWith('es') ? TEXT[key].es : TEXT[key].en
  } catch {
    return TEXT[key].en
  }
}
