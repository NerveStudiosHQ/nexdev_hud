// Shared HUD building blocks. Cards follow the flat panel language used by
// the nex in-game overlays (SellHud): #1a1b1e surface, #2c2e33 hairline
// border, deep neutral shadow — no gradients, sheens or accent glows.
// No backdrop-filter — FiveM CEF renders it as an opaque black box.

export const flatSurface = 'rgba(26,27,30,0.95)'
export const flatShadow = '0 8px 30px rgba(0,0,0,0.5)'

/**
 * Flat nex overlay card (SellHud style). `glass` swaps the solid surface for
 * a translucent one with a hairline top highlight — CEF has no working
 * backdrop-filter, so glass = translucency, not blur.
 */
export function HudCard({ settings, className = '', style = {}, children, radius, glass }) {
  return (
    <div
      className={`relative text-white ${
        glass
          ? 'border border-white/[0.10] shadow-[0_8px_30px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]'
          : 'border border-[#2c2e33] shadow-[0_8px_30px_rgba(0,0,0,0.5)]'
      } ${className}`}
      style={{
        borderRadius: `${radius ?? settings.rounded}px`,
        background: glass ? 'rgba(16,17,20,0.45)' : flatSurface,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

/** Black frame drawn around the game minimap. `rect` is screen fractions. */
export function MinimapBorder({ rect }) {
  if (!rect) return null
  return (
    <div
      className="pointer-events-none absolute rounded-[4px] border-[3px] border-black"
      style={{
        left: `${rect.x * 100}%`,
        top: `${rect.y * 100}%`,
        width: `${rect.w * 100}%`,
        height: `${rect.h * 100}%`,
      }}
    />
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
