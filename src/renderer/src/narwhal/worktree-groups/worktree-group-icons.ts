import {
  Activity,
  Apple,
  Bell,
  Bike,
  Bot,
  Bug,
  Building2,
  Calendar,
  ChartColumn,
  Cloud,
  CreditCard,
  Database,
  Dumbbell,
  FileText,
  FlaskConical,
  Footprints,
  Gift,
  Globe,
  HeartPulse,
  Image,
  KeyRound,
  Layers,
  Lock,
  Mail,
  MapPin,
  Medal,
  MessageSquare,
  Palette,
  Percent,
  Plug,
  QrCode,
  Receipt,
  Search,
  Server,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Stethoscope,
  Ticket,
  Timer,
  Trophy,
  Users,
  Waves,
  Wrench,
  Zap,
  type LucideIcon
} from 'lucide-react'
import { createElement } from 'react'
import * as rendererI18n from '@/i18n/i18n'

// Lucide icons (Orca's icon library), every one a group may already have stored. Ids never
// change or leave this list; the picker offers only the first OFFERED_ICON_COUNT.
const ICONS: readonly {
  id: string
  Icon: LucideIcon
  es: string
  en: string
}[] = [
  { id: 'layers', Icon: Layers, es: 'General', en: 'General' },
  { id: 'sparkles', Icon: Sparkles, es: 'Feature', en: 'Feature' },
  { id: 'bug', Icon: Bug, es: 'Fix', en: 'Fix' },
  { id: 'wrench', Icon: Wrench, es: 'Mantenimiento', en: 'Maintenance' },
  { id: 'flask', Icon: FlaskConical, es: 'Experimento', en: 'Experiment' },
  { id: 'shield', Icon: ShieldCheck, es: 'Seguridad', en: 'Security' },
  { id: 'server', Icon: Server, es: 'Backend', en: 'Backend' },
  { id: 'palette', Icon: Palette, es: 'UI', en: 'UI' },
  { id: 'globe', Icon: Globe, es: 'Web', en: 'Web' },
  { id: 'smartphone', Icon: Smartphone, es: 'Móvil', en: 'Mobile' },
  { id: 'file', Icon: FileText, es: 'Docs', en: 'Docs' },
  { id: 'zap', Icon: Zap, es: 'Rendimiento', en: 'Performance' },

  { id: 'credit-card', Icon: CreditCard, es: 'Pagos', en: 'Payments' },
  { id: 'receipt', Icon: Receipt, es: 'Facturación', en: 'Billing' },
  { id: 'cart', Icon: ShoppingCart, es: 'Checkout', en: 'Checkout' },
  { id: 'percent', Icon: Percent, es: 'Descuentos', en: 'Discounts' },
  { id: 'gift', Icon: Gift, es: 'Beneficios', en: 'Benefits' },
  { id: 'ticket', Icon: Ticket, es: 'Reservas', en: 'Bookings' },
  { id: 'calendar', Icon: Calendar, es: 'Agenda', en: 'Schedule' },
  { id: 'users', Icon: Users, es: 'Clientes', en: 'Customers' },
  { id: 'building', Icon: Building2, es: 'Sedes', en: 'Locations' },
  { id: 'map-pin', Icon: MapPin, es: 'Ubicación', en: 'Place' },
  { id: 'chart', Icon: ChartColumn, es: 'Reportes', en: 'Reports' },
  { id: 'mail', Icon: Mail, es: 'Correos', en: 'Email' },

  { id: 'dumbbell', Icon: Dumbbell, es: 'Gimnasio', en: 'Gym' },
  { id: 'heart-pulse', Icon: HeartPulse, es: 'Bienestar', en: 'Wellness' },
  { id: 'activity', Icon: Activity, es: 'Actividad', en: 'Activity' },
  { id: 'trophy', Icon: Trophy, es: 'Deportes', en: 'Sports' },
  { id: 'medal', Icon: Medal, es: 'Logros', en: 'Achievements' },
  { id: 'bike', Icon: Bike, es: 'Ciclismo', en: 'Cycling' },
  { id: 'waves', Icon: Waves, es: 'Piscina', en: 'Pool' },
  { id: 'footprints', Icon: Footprints, es: 'Running', en: 'Running' },
  { id: 'timer', Icon: Timer, es: 'Clases', en: 'Classes' },
  { id: 'apple', Icon: Apple, es: 'Nutrición', en: 'Nutrition' },
  { id: 'stethoscope', Icon: Stethoscope, es: 'Área médica', en: 'Medical' },

  { id: 'lock', Icon: Lock, es: 'Autenticación', en: 'Auth' },
  { id: 'key', Icon: KeyRound, es: 'Permisos', en: 'Permissions' },
  { id: 'bell', Icon: Bell, es: 'Notificaciones', en: 'Notifications' },
  { id: 'message', Icon: MessageSquare, es: 'Chat', en: 'Chat' },
  { id: 'database', Icon: Database, es: 'Datos', en: 'Data' },
  { id: 'cloud', Icon: Cloud, es: 'Infra', en: 'Infra' },
  { id: 'plug', Icon: Plug, es: 'Integraciones', en: 'Integrations' },
  { id: 'bot', Icon: Bot, es: 'IA', en: 'AI' },
  { id: 'image', Icon: Image, es: 'Media', en: 'Media' },
  { id: 'search', Icon: Search, es: 'Búsqueda', en: 'Search' },
  { id: 'qr', Icon: QrCode, es: 'QR / acceso', en: 'QR / access' },
  { id: 'settings', Icon: Settings, es: 'Configuración', en: 'Settings' }
]

// Generic kinds of work; more made the menu slow to scan.
const OFFERED_ICON_COUNT = 12

export const DEFAULT_WORKTREE_GROUP_ICON = 'layers'

export type WorktreeGroupIconOption = { id: string; Icon: LucideIcon; label: string }

function isSpanish(): boolean {
  // Sidebar tests mock this module with `translate` only; reading the instance there throws.
  try {
    return (rendererI18n.i18n.language ?? 'en').startsWith('es')
  } catch {
    return false
  }
}

/** The picker's icons, plus the group's current one when it is no longer offered. */
export function worktreeGroupIconOptions(currentId?: string): WorktreeGroupIconOption[] {
  const es = isSpanish()
  return ICONS.filter((icon, index) => index < OFFERED_ICON_COUNT || icon.id === currentId).map(
    ({ id, Icon, ...label }) => ({ id, Icon, label: es ? label.es : label.en })
  )
}

/** The icon for a stored id; unknown or missing ids (older groups) fall back to the default. */
export function worktreeGroupIcon(id: string | undefined): LucideIcon {
  return ICONS.find((icon) => icon.id === id)?.Icon ?? Layers
}

/** Renders a group's icon from its stored id; a fixed component so the icon never remounts. */
export function WorktreeGroupIcon({
  icon,
  className
}: {
  icon: string | undefined
  className?: string
}): React.JSX.Element {
  return createElement(worktreeGroupIcon(icon), { className })
}
