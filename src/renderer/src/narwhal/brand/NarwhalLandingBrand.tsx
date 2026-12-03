import { useTranslate } from '@/i18n/use-translate'
import narwhalIcon from './narwhal-icon.png'

/** Landing logo and name: the app icon's narwhal, which carries its own background. */
export function NarwhalLandingBrand(): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      <img
        src={narwhalIcon}
        alt={t('auto.components.Landing.520304a067', 'Orca logo')}
        className="size-20 rounded-2xl border border-border/80 shadow-lg shadow-black/40"
      />
      <h1 className="text-4xl font-bold text-foreground tracking-tight">
        {t('auto.components.Landing.6ca6ff404e', 'ORCA')}
      </h1>
    </>
  )
}
