import { Icon } from '../controls.jsx'
import { HudCard, accentGradient } from './common.jsx'
import { cardinal } from '../../config.js'

const pad = (n) => String(n ?? 0).padStart(2, '0')

/**
 * Top-center location bar: compass tile + street/zone + postal chip + clock.
 * Mirrors the watermark badge layout — accent tile on the left, stacked text,
 * accent-dot chips.
 */
export default function LocationBar({ settings: s, location: loc }) {
  const grad = accentGradient(s)
  const showText = s.showStreet && (loc.street || loc.zone)

  return (
    <HudCard settings={s} className="flex items-center gap-3 px-3 py-2.5">
      {s.showCompass && (
        <div
          className="flex h-10 w-10 flex-shrink-0 flex-col items-center justify-center leading-none"
          style={{
            borderRadius: `${Math.min(12, 4 + s.rounded * 0.4)}px`,
            background: grad,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -8px 14px rgba(0,0,0,0.22), 0 4px 14px ${s.accent}45`,
          }}
        >
          <span className="text-[13px] font-bold text-white">{cardinal(loc.heading ?? 0)}</span>
          <span className="mt-[2px] text-[8px] font-semibold text-white/75 tabular-nums">
            {loc.heading ?? 0}°
          </span>
        </div>
      )}

      {showText && (
        <div className="flex min-w-0 flex-col justify-center pr-1 leading-tight">
          <span className="max-w-[240px] truncate text-[14px] font-semibold text-white">
            {loc.street || '—'}
          </span>
          {loc.zone ? (
            <span className="mt-[3px] flex items-center gap-1.5 text-[11px] font-medium text-white/50">
              <span
                className="h-[5px] w-[5px] flex-shrink-0 rounded-full"
                style={{ background: grad, boxShadow: `0 0 6px ${s.accent}80` }}
              />
              {loc.zone}
            </span>
          ) : null}
        </div>
      )}

      {s.showPostal && loc.postal ? (
        <div className="flex h-8 items-center gap-1.5 rounded-[8px] border border-white/[0.08] bg-white/[0.05] px-2.5">
          <Icon name="pin" className="h-[13px] w-[13px]" strokeWidth={2} style={{ color: s.iconColor }} />
          <span className="text-[12px] font-semibold tabular-nums text-white/85">{loc.postal}</span>
        </div>
      ) : null}

      {s.showTime && (
        <div className="flex h-8 items-center gap-1.5 rounded-[8px] border border-white/[0.08] bg-white/[0.05] px-2.5">
          <Icon name="clock" className="h-[13px] w-[13px]" strokeWidth={2} style={{ color: s.iconColor }} />
          <span className="text-[12px] font-semibold tabular-nums text-white/85">
            {pad(loc.hour)}:{pad(loc.minute)}
          </span>
        </div>
      )}
    </HudCard>
  )
}
