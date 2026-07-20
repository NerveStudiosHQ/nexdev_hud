import { Icon } from '../controls.jsx'
import { HudCard, accentGradient } from './common.jsx'
import { SPEED, ALTITUDE, cardinal } from '../../config.js'

const KIND_ICON = { car: 'car', boat: 'anchor', heli: 'heli', plane: 'plane' }

/** Small labeled stat used in the bottom strip of the vehicle card. */
function MiniStat({ settings, icon, label, value, warn, pulse }) {
  return (
    <div className={`flex items-center gap-1.5 ${pulse ? 'nex-pulse' : ''}`}>
      <Icon
        name={icon}
        className="w-[14px] h-[14px] flex-shrink-0"
        strokeWidth={2}
        style={{ color: warn ? '#f43f5e' : settings.iconColor }}
      />
      <div className="flex flex-col leading-none">
        <span className={`text-[12px] font-semibold tabular-nums ${warn ? 'text-[#f43f5e]' : 'text-white'}`}>
          {value}
        </span>
        <span className="mt-[2px] text-[9px] font-medium uppercase tracking-[0.08em] text-white/40">
          {label}
        </span>
      </div>
    </div>
  )
}

function Divider() {
  return <div className="h-6 w-px bg-white/[0.08]" />
}

export default function VehicleCluster({ settings: s, vehicle: v }) {
  const kind = v.kind || 'car'
  const unitKey = kind === 'boat' ? s.boatSpeedUnit : s.speedUnit
  const unit = SPEED[unitKey] || SPEED.mph
  const speed = Math.round((v.speed || 0) * unit.factor)
  const alt = ALTITUDE[s.altitudeUnit] || ALTITUDE.ft
  const grad = accentGradient(s)

  const air = kind === 'heli' || kind === 'plane'

  const mini = []
  if (s.showFuel) {
    mini.push({ icon: 'fuel', label: 'Fuel', value: `${Math.round(v.fuel ?? 0)}%`, warn: (v.fuel ?? 100) <= 12 })
  }
  if (s.showEngine) {
    mini.push({ icon: 'engine', label: 'Engine', value: `${Math.round(v.engine ?? 100)}%`, warn: (v.engine ?? 100) <= 30 })
  }
  if (kind === 'car' && s.showSeatbelt) {
    mini.push({
      icon: 'belt',
      label: 'Belt',
      value: v.seatbelt ? 'ON' : 'OFF',
      warn: !v.seatbelt,
      pulse: !v.seatbelt,
    })
  }
  if (kind === 'boat') {
    mini.push({ icon: 'waves', label: 'Depth', value: `${Math.round((v.depth ?? 0) * alt.factor)} ${alt.label.toLowerCase()}` })
    mini.push({ icon: 'anchor', label: 'Anchor', value: v.anchored ? 'SET' : '—', warn: false })
    mini.push({ icon: 'compass', label: 'HDG', value: `${cardinal(v.heading ?? 0)} ${v.heading ?? 0}°` })
  }
  if (air) {
    mini.push({ icon: 'altitude', label: 'ASL', value: `${Math.round((v.altitude ?? 0) * alt.factor)}` })
    mini.push({ icon: 'altitude', label: 'AGL', value: `${Math.round((v.altitudeAgl ?? 0) * alt.factor)}` })
    mini.push({ icon: 'compass', label: 'HDG', value: `${cardinal(v.heading ?? 0)} ${v.heading ?? 0}°` })
    if (kind === 'heli') {
      mini.push({ icon: 'heli', label: 'Rotor', value: `${Math.round(v.rotor ?? 100)}%`, warn: (v.rotor ?? 100) <= 30 })
    } else {
      // 0 = up, 1..2 in motion, 3 = down (GetLandingGearState)
      const gs = v.gearState ?? 3
      mini.push({ icon: 'plane', label: 'Gear', value: gs === 0 ? 'UP' : gs === 3 ? 'DOWN' : '···' })
    }
  }

  return (
    <HudCard settings={s} className="px-4 py-3">
      <div className="flex items-center gap-4">
        {/* Kind tile — the watermark monogram tile, reused for the vehicle icon */}
        <div
          className="flex h-10 w-10 flex-shrink-0 items-center justify-center"
          style={{
            borderRadius: `${Math.min(12, 4 + s.rounded * 0.4)}px`,
            background: grad,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -8px 14px rgba(0,0,0,0.22), 0 4px 14px ${s.accent}45`,
          }}
        >
          <Icon name={KIND_ICON[kind]} className="w-5 h-5 text-white" strokeWidth={2} />
        </div>

        {/* Speed block */}
        <div className="flex items-end gap-1.5 leading-none">
          <span className="text-[30px] font-bold tabular-nums tracking-tight text-white">
            {speed}
          </span>
          <span className="mb-[3px] text-[10px] font-semibold uppercase tracking-[0.1em] text-white/45">
            {unit.label}
          </span>
        </div>

        {/* Gear chip (ground vehicles only) */}
        {kind === 'car' && (
          <div className="flex h-7 min-w-[28px] items-center justify-center rounded-[8px] border border-white/[0.08] bg-white/[0.05] px-2 text-[13px] font-bold tabular-nums text-white/85">
            {v.gear === 0 ? 'R' : v.gear ?? 1}
          </div>
        )}
      </div>

      {/* RPM bar — thin accent gradient line, cars & boats */}
      {!air && (
        <div className="mt-2.5 h-[4px] w-full overflow-hidden rounded-full bg-white/[0.10]">
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.round((v.rpm ?? 0) * 100)}%`,
              background: grad,
              boxShadow: `0 0 8px ${s.accent}80`,
              transition: 'width 0.15s linear',
            }}
          />
        </div>
      )}

      {/* Mini stats strip */}
      {mini.length > 0 && (
        <div className="mt-2.5 flex items-center gap-3 border-t border-white/[0.07] pt-2.5">
          {mini.map((m, i) => (
            <div key={m.label + i} className="flex items-center gap-3">
              {i > 0 && <Divider />}
              <MiniStat settings={s} {...m} />
            </div>
          ))}
        </div>
      )}
    </HudCard>
  )
}
