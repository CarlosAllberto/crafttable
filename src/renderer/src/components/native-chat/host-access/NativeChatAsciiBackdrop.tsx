import GradientASCII from '../../onboarding/landing/GradientASCII'

/** Sits behind the whole chat surface (composer included); the surface must be `relative isolate`. */
export function NativeChatAsciiBackdrop({ show }: { show: boolean }): React.JSX.Element | null {
  if (!show) {
    return null
  }
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 opacity-40">
      <GradientASCII
        colors={['#0f1a2e', '#2f5fa8', '#5f93e0', '#b9d3f8']}
        shape="rise"
        cellSize={20}
        density={0.55}
        glyphOpacity={0.6}
        gradientOpacity={0.35}
        glow={0.1}
        grain={0.04}
        speed={0.6}
        clickEffect="none"
      />
    </div>
  )
}
