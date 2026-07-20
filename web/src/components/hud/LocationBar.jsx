import { Icon } from '../controls.jsx'
import { HudCard, IconTile } from './common.jsx'
import { cardinal } from '../../config.js'

const pad = (n) => String(n ?? 0).padStart(2, '0')

/**
 * Top-center location bar: compass tile + street/zone + clock.
 * Flat SellHud-style card — neutral tiles, no gradients.
 */
export default function LocationBar({ settings: s, location: loc }) {
  const showText = s.showStreet && (loc.street || loc.zone)

  return (
    <HudCard settings={s} className="flex items-center gap-3 px-3 py-2.5">
      {s.showCompass && (
        <IconTile settings={s} className="flex-col leading-none">
          <span className="text-[13px] font-bold text-white">{cardinal(loc.heading ?? 0)}</span>
          <span className="mt-[2px] text-[8px] font-semibold text-[#909296] tabular-nums">
            {loc.heading ?? 0}°
          </span>
        </IconTile>
      )}

      {showText && (
        <div className="flex min-w-0 flex-col justify-center pr-1 leading-tight">
          <span className="max-w-[240px] truncate text-[14px] font-semibold text-white">
            {loc.street || '—'}
          </span>
          {loc.zone ? (
            <span className="mt-[3px] flex items-center gap-1.5 text-[11px] font-medium text-[#909296]">
              <span className="h-[5px] w-[5px] flex-shrink-0 rounded-full bg-white/70" />
              {loc.zone}
            </span>
          ) : null}
        </div>
      )}

      {s.showTime && (
        <div className="flex h-8 items-center gap-1.5 rounded-[6px] bg-[#25262b] px-2.5">
          <Icon name="clock" className="h-[13px] w-[13px]" strokeWidth={1.75} style={{ color: s.iconColor }} />
          <span className="text-[12px] font-semibold tabular-nums text-[#c1c2c5]">
            {pad(loc.hour)}:{pad(loc.minute)}
          </span>
        </div>
      )}
    </HudCard>
  )
}
