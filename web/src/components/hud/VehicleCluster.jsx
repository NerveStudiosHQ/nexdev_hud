import { Icon } from '../controls.jsx'
import { HudCard, IconTile } from './common.jsx'
import { SPEED, ALTITUDE, cardinal } from '../../config.js'

const KIND_ICON = { car: 'car', boat: 'anchor', heli: 'heli', plane: 'plane' }

// Gauge top end per unit — the arc clamps at these.
const GAUGE_MAX = { mph: 160, kmh: 260, knots: 90 }

// Speedometer geometry: 240° sweep starting at 150° (bottom-left) and ending
// at 30° (bottom-right), the classic gauge shape.
const SIZE = 124
const SWEEP = 240 / 360
const R_SPEED = 54
const R_RPM = 45

/** One gauge arc drawn with the dasharray technique on a rotated circle. */
function Arc({ r, width, color, frac, cap = 'round' }) {
  const c = 2 * Math.PI * r
  const vis = Math.max(0.001, c * SWEEP * Math.max(0, Math.min(1, frac)))
  return (
    <circle
      className="nex-ring-arc"
      cx={SIZE / 2}
      cy={SIZE / 2}
      r={r}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap={cap}
      strokeDasharray={`${vis} ${c}`}
      transform={`rotate(150 ${SIZE / 2} ${SIZE / 2})`}
    />
  )
}

/** Small labeled stat used in the side strip of the vehicle card. */
function MiniStat({ settings, icon, label, value, warn, pulse }) {
  return (
    <div className={`flex items-center gap-1.5 ${pulse ? 'nex-pulse' : ''}`}>
      <Icon
        name={icon}
        className="w-[14px] h-[14px] flex-shrink-0"
        strokeWidth={1.75}
        style={{ color: warn ? '#f87171' : settings.iconColor }}
      />
      <div className="flex flex-col leading-none">
        <span className={`text-[12px] font-semibold tabular-nums ${warn ? 'text-red-400' : 'text-white'}`}>
          {value}
        </span>
        <span className="mt-[2px] text-[9px] font-medium uppercase tracking-[0.08em] text-[#909296]">
          {label}
        </span>
      </div>
    </div>
  )
}

export default function VehicleCluster({ settings: s, vehicle: v }) {
  const kind = v.kind || 'car'
  const unitKey = kind === 'boat' ? s.boatSpeedUnit : s.speedUnit
  const unit = SPEED[unitKey] || SPEED.mph
  const speed = Math.round((v.speed || 0) * unit.factor)
  const speedFrac = speed / (GAUGE_MAX[unitKey] || 160)
  const alt = ALTITUDE[s.altitudeUnit] || ALTITUDE.ft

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
    mini.push({ icon: 'anchor', label: 'Anchor', value: v.anchored ? 'SET' : '—' })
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
    <HudCard settings={s} className="flex items-center gap-4 px-4 py-3">
      {/* Speedometer gauge: outer speed arc, inner RPM arc, values centered */}
      <div className="relative flex-shrink-0" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <Arc r={R_SPEED} width={6} color="#2c2e33" frac={1} />
          <Arc r={R_SPEED} width={6} color="rgba(255,255,255,0.85)" frac={speedFrac} />
          <Arc r={R_RPM} width={3} color="#2c2e33" frac={1} />
          <Arc r={R_RPM} width={3} color="#909296" frac={v.rpm ?? 0} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <span className="text-[27px] font-bold tabular-nums tracking-tight text-white">
            {speed}
          </span>
          <span className="mt-[3px] text-[9px] font-semibold uppercase tracking-[0.1em] text-[#909296]">
            {unit.label}
          </span>
          {kind === 'car' && (
            <span className="mt-[5px] flex h-[19px] min-w-[19px] items-center justify-center rounded-[5px] bg-[#25262b] px-1 text-[11px] font-bold tabular-nums text-[#c1c2c5]">
              {v.gear === 0 ? 'R' : v.gear ?? 1}
            </span>
          )}
        </div>
      </div>

      <div className="h-[88px] w-px flex-shrink-0 bg-[#2c2e33]" />

      {/* Vehicle kind + stats */}
      <div className="flex flex-col gap-2.5 py-0.5">
        <IconTile settings={s} className="!h-8 !w-8">
          <Icon
            name={KIND_ICON[kind]}
            className="w-4 h-4"
            strokeWidth={1.75}
            style={{ color: s.iconColor }}
          />
        </IconTile>
        <div className={`grid gap-x-5 gap-y-2.5 ${mini.length > 3 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {mini.map((m, i) => (
            <MiniStat key={m.label + i} settings={s} {...m} />
          ))}
        </div>
      </div>
    </HudCard>
  )
}
