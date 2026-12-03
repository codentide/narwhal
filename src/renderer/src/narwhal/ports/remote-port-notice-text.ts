import * as rendererI18n from '@/i18n/i18n'

const TEXT = {
  opened: {
    es: '{{host}} abrió el puerto {{port}} en {{workspace}}',
    en: '{{host}} opened port {{port}} in {{workspace}}'
  },
  open: {
    es: 'Abrir',
    en: 'Open'
  }
} as const

export type RemotePortNoticeTextKey = keyof typeof TEXT

export function remotePortNoticeText(
  key: RemotePortNoticeTextKey,
  values: Record<string, string | number> = {}
): string {
  let language = 'en'
  // Tests that mock the i18n module may not provide the instance.
  try {
    language = rendererI18n.i18n.language ?? 'en'
  } catch {
    // Keep English.
  }
  const template = language.startsWith('es') ? TEXT[key].es : TEXT[key].en
  return template.replace(/\{\{(\w+)\}\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match
  )
}
