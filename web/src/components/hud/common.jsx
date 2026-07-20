// Shared HUD building blocks. Cards follow the flat panel language used by
// the nex in-game overlays (SellHud): #1a1b1e surface, #2c2e33 hairline
// border, deep neutral shadow — no gradients, sheens or accent glows.
// No backdrop-filter — FiveM CEF renders it as an opaque black box.

export const flatSurface = 'rgba(26,27,30,0.95)'
export const flatShadow = '0 8px 30px rgba(0,0,0,0.5)'

/** Flat nex overlay card (SellHud style). */
export function HudCard({ settings, className = '', style = {}, children, radius }) {
  return (
    <div
      className={`relative border border-[#2c2e33] text-white shadow-[0_8px_30px_rgba(0,0,0,0.5)] ${className}`}
      style={{
        borderRadius: `${radius ?? settings.rounded}px`,
        background: flatSurface,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

/** Flat neutral icon tile (replaces the old accent-gradient tile). */
export function IconTile({ settings, className = '', children }) {
  return (
    <div
      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center border border-[#373a40] bg-[#25262b] ${className}`}
      style={{ borderRadius: `${Math.min(10, 4 + settings.rounded * 0.4)}px` }}
    >
      {children}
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
