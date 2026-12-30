import * as rendererI18n from '@/i18n/i18n'

// Matches upstream's parent-picker deferral: open prompts once the closing menu has returned focus.
export const AFTER_MENU_CLOSE_MS = 200

// Fork-only strings: upstream's catalogs are generated, so these switch on the UI language here.
const LABELS = {
  menu: { es: 'Grupo de worktrees', en: 'Worktree Group' },
  newGroup: { es: 'Nuevo grupo de worktrees', en: 'New Worktree Group' },
  defaultName: { es: 'Nuevo grupo', en: 'New group' },
  remove: { es: 'Sacar del grupo de worktrees', en: 'Remove from Worktree Group' },
  rename: { es: 'Renombrar grupo', en: 'Rename Group' },
  deleteGroup: { es: 'Eliminar grupo', en: 'Delete Group' },
  deleteGroupOnly: { es: 'Eliminar solo el grupo', en: 'Delete Group Only' },
  keepGroup: { es: 'Conservar grupo', en: 'Keep Group' },
  emptiedTitle: { es: 'El grupo «{name}» quedó vacío', en: '“{name}” has no worktrees left' },
  emptiedDescription: {
    es: '¿Quieres eliminar también el grupo? Si lo conservas, queda en el menú de filtros.',
    en: 'Delete the group too? If you keep it, find it in the workspace options menu.'
  },
  ungroup: { es: 'Desagrupar', en: 'Ungroup' },
  moveToStatus: { es: 'Mover todos a estado', en: 'Move All to Status' },
  markRead: { es: 'Marcar todos como leídos', en: 'Mark All Read' },
  viewMenu: { es: 'Grupos de worktrees', en: 'Worktree groups' },
  showFolders: { es: 'Mostrar como carpetas', en: 'Show as folders' },
  collapseAll: { es: 'Contraer todos', en: 'Collapse all' },
  expandAll: { es: 'Expandir todos', en: 'Expand all' },
  save: { es: 'Guardar', en: 'Save' },
  color: { es: 'Color', en: 'Color' },
  icon: { es: 'Ícono', en: 'Icon' },
  composerField: { es: 'Grupo de worktrees', en: 'Worktree group' },
  noGroup: { es: 'Sin grupo', en: 'No group' },
  newGroupOption: { es: 'Nuevo grupo…', en: 'New group…' },
  groupName: { es: 'Nombre del grupo', en: 'Group name' },
  actions: { es: 'Acciones del grupo', en: 'Group actions' }
} as const

function uiLanguage(): string {
  // Sidebar tests mock this module with `translate` only; reading the instance there throws.
  try {
    return rendererI18n.i18n.language ?? 'en'
  } catch {
    return 'en'
  }
}

export function worktreeGroupLabel(key: keyof typeof LABELS): string {
  return uiLanguage().startsWith('es') ? LABELS[key].es : LABELS[key].en
}
