import {
  BriefcaseBusiness,
  Building2,
  CodeXml,
  Dumbbell,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  Heart,
  House,
  Palette,
  Rocket,
  Users,
  type LucideIcon
} from 'lucide-react'

// Contexts, not kinds of work, and none the rail already uses. Stored ids never change or leave this list.
export const NARWHAL_SPACE_ICONS: readonly {
  id: string
  Icon: LucideIcon
  es: string
  en: string
}[] = [
  { id: 'briefcase', Icon: BriefcaseBusiness, es: 'Trabajo', en: 'Work' },
  { id: 'house', Icon: House, es: 'Personal', en: 'Personal' },
  { id: 'building', Icon: Building2, es: 'Empresa', en: 'Company' },
  { id: 'users', Icon: Users, es: 'Equipo', en: 'Team' },
  { id: 'code', Icon: CodeXml, es: 'Código', en: 'Code' },
  { id: 'rocket', Icon: Rocket, es: 'Lanzamiento', en: 'Launch' },
  { id: 'flask', Icon: FlaskConical, es: 'Experimentos', en: 'Experiments' },
  { id: 'palette', Icon: Palette, es: 'Diseño', en: 'Design' },
  { id: 'graduation', Icon: GraduationCap, es: 'Estudio', en: 'Study' },
  { id: 'dumbbell', Icon: Dumbbell, es: 'Deporte', en: 'Sports' },
  { id: 'heart', Icon: Heart, es: 'Favoritos', en: 'Favorites' },
  { id: 'gamepad', Icon: Gamepad2, es: 'Juegos', en: 'Games' }
]

/** undefined for a space without an icon or with an unknown id; it shows its initial instead. */
export function narwhalSpaceIcon(id: string | undefined): LucideIcon | undefined {
  return NARWHAL_SPACE_ICONS.find((icon) => icon.id === id)?.Icon
}
