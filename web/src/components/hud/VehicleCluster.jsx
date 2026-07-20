import { Icon } from '../controls.jsx'
import { HudCard, IconTile } from './common.jsx'
import { SPEED, ALTITUDE, cardinal } from '../../config.js'

const KIND_ICON = { car: 'car', boat: 'anchor', heli: 'heli', plane: 'plane' }

/** Small labeled stat used in the bottom strip of the vehicle card. */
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

function Divider() {
  return <div className="h-6 w-px bg-[#2c2e33]" />
}

export default function VehicleCluster({ settings: s, vehicle: v }) {
  const kind = v.kind || 'car'
  const unitKey = kind === 'boat' ? s.boatSpeedUnit : s.speedUnit
  const unit = SPEED[unitKey] || SPEED.mph
  const speed = Math.round((v.speed || 0) * unit.factor)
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
        <IconTile settings={s}>
          <Icon
            name={KIND_ICON[kind]}
            className="w-5 h-5"
            strokeWidth={1.75}
            style={{ color: s.iconColor }}
          />
        </IconTile>

        {/* Speed block */}
        <div className="flex items-end gap-1.5 leading-none">
          <span className="text-[30px] font-bold tabular-nums tracking-tight text-white">
            {speed}
          </span>
          <span className="mb-[3px] text-[10px] font-semibold uppercase tracking-[0.1em] text-[#909296]">
            {unit.label}
          </span>
        </div>

        {/* Gear chip (ground vehicles only) */}
        {kind === 'car' && (
          <div className="flex h-7 min-w-[28px] items-center justify-center rounded-[6px] bg-[#25262b] px-2 text-[13px] font-bold tabular-nums text-[#c1c2c5]">
            {v.gear === 0 ? 'R' : v.gear ?? 1}
          </div>
        )}
      </div>

      {/* RPM bar — flat white fill, cars & boats */}
      {!air && (
        <div className="mt-2.5 h-[4px] w-full overflow-hidden rounded-full bg-[#2c2e33]">
          <div
            className="h-full rounded-full bg-white/[0.85]"
            style={{
              width: `${Math.round((v.rpm ?? 0) * 100)}%`,
              transition: 'width 0.15s linear',
            }}
          />
        </div>
      )}

      {/* Mini stats strip */}
      {mini.length > 0 && (
        <div className="mt-2.5 flex items-center gap-3 border-t border-[#2c2e33] pt-2.5">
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
