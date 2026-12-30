import { useIntlLocale } from '@/i18n/use-translate'
import { uiLanguage } from '../i18n/ui-language'

// Fork-only strings: upstream's catalogs are generated, so these switch on the UI language here.
const LABELS = {
  spaces: { es: 'Espacios', en: 'Spaces' },
  allProjects: { es: 'Todos los proyectos', en: 'All projects' },
  all: { es: 'Todos', en: 'All' },
  custom: { es: 'Personalizado', en: 'Custom' },
  manageSpaces: { es: 'Gestionar espacios…', en: 'Manage spaces…' },
  newSpace: { es: 'Nuevo espacio', en: 'New space' },
  editSpaceTitle: { es: 'Editar espacio', en: 'Edit space' },
  addSpace: { es: 'Agregar espacio', en: 'Add space' },
  searchSpaces: { es: 'Buscar espacios', en: 'Search spaces' },
  deleteSpace: { es: 'Eliminar espacio', en: 'Delete space' },
  confirmDelete: { es: 'Eliminar', en: 'Delete' },
  deleteDescription: {
    es: 'Los proyectos no se borran: solo dejan de estar en este espacio.',
    en: 'Projects are not deleted. They just leave this space.'
  },
  editSpaceAria: { es: 'Editar', en: 'Edit' },
  deleteSpaceAria: { es: 'Eliminar', en: 'Delete' },
  dialogDescription: {
    es: 'Elegí qué proyectos se ven en la barra lateral cuando este espacio está activo.',
    en: 'Choose which projects appear in the sidebar when this space is active.'
  },
  nameField: { es: 'Nombre', en: 'Name' },
  iconField: { es: 'Ícono', en: 'Icon' },
  iconInitial: { es: 'Inicial', en: 'Initial' },
  cancel: { es: 'Cancelar', en: 'Cancel' },
  save: { es: 'Guardar', en: 'Save' },
  inSpace: { es: 'en', en: 'in' },
  projects: { es: 'Proyectos', en: 'Projects' },
  oneProject: { es: '1 proyecto', en: '1 project' },
  manyProjects: { es: '{count} proyectos', en: '{count} projects' },
  noProjects: { es: 'Sin proyectos', en: 'No projects' },
  active: { es: 'Activo', en: 'Active' },
  emptyTitle: { es: 'No hay espacios.', en: 'No spaces yet.' },
  emptyHint: {
    es: 'Agrupá proyectos para ver en la barra lateral solo los de un contexto, como trabajo o personal.',
    en: 'Group projects to see only those from one context, such as work or personal, in the sidebar.'
  },
  noSearchMatches: { es: 'No hay espacios que coincidan.', en: 'No spaces match this search.' },
  switchSpace: { es: 'Cambiar de espacio', en: 'Switch space' },
  cycleShortcut: { es: 'Cambiar de espacio', en: 'Cycle spaces' },
  settingsDescription: {
    es: 'Agrupar proyectos en espacios y cambiar entre ellos desde la barra lateral.',
    en: 'Group projects into spaces and switch between them from the sidebar.'
  },
  // Search keywords: each concept carries both words so it is findable in either language.
  keywordSpace: { es: 'espacio', en: 'space' },
  keywordSpaces: { es: 'espacios', en: 'spaces' },
  keywordProjects: { es: 'proyectos', en: 'projects' },
  keywordFilter: { es: 'filtro', en: 'filter' },
  keywordSidebar: { es: 'sidebar', en: 'sidebar' }
} as const

export type NarwhalSpaceLabelKey = keyof typeof LABELS
export type NarwhalSpaceLabelFn = (key: NarwhalSpaceLabelKey) => string

function labelIn(language: string, key: NarwhalSpaceLabelKey): string {
  return language.startsWith('es') ? LABELS[key].es : LABELS[key].en
}

/** Both language values of a key, deduplicated: for search keywords that must match in either language. */
export function narwhalSpaceLabelAllLanguages(key: NarwhalSpaceLabelKey): string[] {
  return [...new Set([LABELS[key].es, LABELS[key].en])]
}

/** For non-React callers; components use the hook so a language change re-renders them. */
export function narwhalSpaceLabel(key: NarwhalSpaceLabelKey): string {
  return labelIn(uiLanguage(), key)
}

// The React Compiler memoizes a call with constant arguments, so components must take the locale as a dependency.
export function useNarwhalSpaceLabel(): NarwhalSpaceLabelFn {
  const locale = useIntlLocale()
  return (key) => labelIn(locale, key)
}

export function projectCountLabel(label: NarwhalSpaceLabelFn, count: number): string {
  return count === 1 ? label('oneProject') : label('manyProjects').replace('{count}', String(count))
}

export function editSpaceAriaLabel(label: NarwhalSpaceLabelFn, name: string): string {
  return `${label('editSpaceAria')} ${name}`
}

export function deleteSpaceAriaLabel(label: NarwhalSpaceLabelFn, name: string): string {
  return `${label('deleteSpaceAria')} ${name}`
}

export function inSpaceLabel(label: NarwhalSpaceLabelFn, spaceName: string): string {
  return `${label('inSpace')} ${spaceName}`
}
