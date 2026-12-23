import { WALLPAPER_PRESETS, getActiveAccentHex, isValidImageUrl } from '../data/appearance'
import CanvasBackdrop from './CanvasBackdrop'

export default function Backdrop({ appearance }) {
  const preset = WALLPAPER_PRESETS.find((w) => w.id === appearance?.wallpaperPreset)
  const useCustom =
    appearance?.wallpaperPreset === 'custom' && isValidImageUrl(appearance?.wallpaperUrl)
  const usePreset = preset && preset.id !== 'none' && preset.css !== 'none'
  const pattern = appearance?.pattern || 'dots'
  const auroraOpacity = appearance?.auroraEnabled
    ? Math.max(0, Math.min(1, (appearance?.auroraIntensity ?? 85) / 100))
    : 0
  const dimOpacity = Math.max(0, Math.min(0.9, (appearance?.wallpaperDim ?? 62) / 100))
  const blurPx = Math.max(0, Math.min(24, Number(appearance?.wallpaperBlur ?? 4)))

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      style={{ backgroundColor: 'var(--bg-base)' }}
      aria-hidden="true"
    >
      {/* Wallpaper layer */}
      {useCustom && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-500"
          style={{
            backgroundImage: `url("${appearance.wallpaperUrl.trim().replace(/"/g, '%22')}")`,
            filter: `blur(${blurPx}px)`,
            transform: 'scale(1.06)',
          }}
        />
      )}

      {!useCustom && usePreset && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ background: preset.css }}
        />
      )}

      {/* Dim overlay when a wallpaper is active */}
      {(useCustom || usePreset) && (
        <div
          className="absolute inset-0 transition-colors duration-300"
          style={{
            backgroundColor: `rgba(0, 0, 0, ${useCustom ? dimOpacity : dimOpacity * 0.55})`,
          }}
        />
      )}

      {/* Pattern overlay */}
      {pattern === 'dots' && <div className="absolute inset-0 bg-grid-dots opacity-80" />}
      {pattern === 'lines' && <div className="absolute inset-0 bg-grid-lines opacity-80" />}

      {/* Animated Aurora Orbs */}
      {auroraOpacity > 0 && (
        <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: auroraOpacity }}>
          <div className="aurora-orb-1 absolute -top-40 left-[12%] w-[36rem] h-[36rem] rounded-full blur-3xl" />
          <div className="aurora-orb-2 absolute bottom-[-14rem] right-[6%] w-[32rem] h-[32rem] rounded-full blur-3xl" />
        </div>
      )}

      {/* Interactive Canvas Layer */}
      <CanvasBackdrop
        effect={appearance?.canvasEffect}
        intensity={appearance?.canvasIntensity}
        accentHex={getActiveAccentHex(appearance || {})}
        reducedMotion={Boolean(appearance?.reducedMotion)}
      />
    </div>
  )
}
