// Shared HUD building blocks. Every element uses the exact card treatment
// from nex_watermark: layered dark gradient, hairline white border, top sheen,
// deep shadow with a soft accent glow. No backdrop-filter — FiveM CEF renders
// it as an opaque black box.

export const cardBackground =
  'linear-gradient(160deg, rgba(22,22,27,0.94) 0%, rgba(10,10,12,0.96) 60%, rgba(14,14,17,0.94) 100%)'

export function cardShadow(accent) {
  return `0 12px 40px rgba(0,0,0,0.55), 0 4px 24px ${accent}30, inset 0 1px 0 rgba(255,255,255,0.06)`
}

export function accentGradient(s) {
  return `linear-gradient(135deg, ${s.accent} 0%, ${s.accent2} 100%)`
}

/** The nex dark card with sheen. */
export function HudCard({ settings, className = '', style = {}, children, radius }) {
  return (
    <div
      className={`relative overflow-hidden border border-white/[0.08] text-white ${className}`}
      style={{
        borderRadius: `${radius ?? settings.rounded}px`,
        background: cardBackground,
        boxShadow: cardShadow(settings.accent),
        ...style,
      }}
    >
      {/* Soft sheen across the top of the card */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 45%)',
          borderRadius: 'inherit',
        }}
      />
      <div className="relative">{children}</div>
    </div>
  )
}

/**
 * Positioned, scalable, optionally draggable wrapper for a HUD cluster.
 * Position is the cluster CENTER as a % of the viewport — resolution
 * independent, same convention as nex_watermark.
 */
export function Cluster({ x, y, scale = 1, editMode, onDragStart, children, hidden }) {
  return (
    <div
      onMouseDown={editMode ? onDragStart : undefined}
      className={`absolute ${
        editMode ? 'cursor-grab ring-2 ring-white/70 rounded-[14px] z-50' : 'pointer-events-none'
      }`}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: `translate(-50%, -50%) scale(${scale})`,
        transformOrigin: 'center',
        opacity: hidden ? 0 : 1,
        transition: 'opacity 400ms ease',
      }}
    >
      {children}
    </div>
  )
}

/** Ring color for a stat, honoring the global icon color override. */
export function statColor(s, key) {
  return s.useGlobalIconColor ? s.iconColor : s[`color${key}`]
}
