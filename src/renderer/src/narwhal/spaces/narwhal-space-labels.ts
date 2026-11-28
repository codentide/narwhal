import { useIntlLocale } from '@/i18n/use-translate'
import { uiLanguage } from '../i18n/ui-language'

// Fork-only strings: upstream's catalogs are generated, so these switch on the UI language here.
const LABELS = {
  spaces: { es: 'Espacios', en: 'Spaces' },
  allProjects: { es: 'Todos los proyectos', en: 'All projects' },
  custom: { es: 'Personalizado', en: 'Custom' },
  manageSpaces: { es: 'Gestionar espacios…', en: 'Manage spaces…' },
  newSpace: { es: 'Nuevo espacio', en: 'New space' },
  spaceName: { es: 'Nombre del espacio', en: 'Space name' },
  rename: { es: 'Renombrar', en: 'Rename' },
  deleteSpace: { es: 'Eliminar espacio', en: 'Delete space' },
  noSpace: { es: 'Sin espacio', en: 'No space' },
  projects: { es: 'Proyectos', en: 'Projects' },
  switchSpace: { es: 'Cambiar de espacio', en: 'Switch space' },
  cycleShortcut: { es: 'Cambiar de espacio', en: 'Cycle spaces' },
  settingsDescription: {
    es: 'Agrupar proyectos en espacios y cambiar entre ellos desde la barra lateral.',
    en: 'Group projects into spaces and switch between them from the sidebar.'
  }
} as const

export type NarwhalSpaceLabelKey = keyof typeof LABELS

function labelIn(language: string, key: NarwhalSpaceLabelKey): string {
  return language.startsWith('es') ? LABELS[key].es : LABELS[key].en
}

/** For non-React callers; components use the hook so a language change re-renders them. */
export function narwhalSpaceLabel(key: NarwhalSpaceLabelKey): string {
  return labelIn(uiLanguage(), key)
}

// The React Compiler memoizes a call with constant arguments, so components must take the locale as a dependency.
export function useNarwhalSpaceLabel(): (key: NarwhalSpaceLabelKey) => string {
  const locale = useIntlLocale()
  return (key) => labelIn(locale, key)
}
