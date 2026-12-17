import React from 'react'
import { useAppStore } from '@/store/index'
import { useTranslate } from '@/i18n/use-translate'
import { LandingBrand } from '@/components/onboarding/landing/landing-layout'

/** Covers the Code workbench with a placeholder while Canvas mode is selected. */
export function CanvasComingSoonGate(): React.JSX.Element | null {
  const t = useTranslate()
  const canvas = useAppStore((s) => s.sidebarBody === 'canvas')
  if (!canvas) {
    return null
  }
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-background">
      <LandingBrand />
      <p className="text-sm text-muted-foreground text-center">
        {t('sidebar.mode.canvasSoon', 'Coming soon')}
      </p>
    </div>
  )
}
