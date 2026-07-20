import { Icon } from '../controls.jsx'
import { flatSurface, flatShadow, statColor } from './common.jsx'

const RING_SIZE = 46
const RING_STROKE = 3.5
const R = (RING_SIZE - RING_STROKE) / 2
const CIRC = 2 * Math.PI * R

/**
 * One status ring: flat dark circular tile (SellHud surface language) with an
 * SVG progress arc and a centered icon. `iconColorOverride` lets a ring light
 * its icon up independently (used by the voice ring while transmitting).
 */
function StatusRing({ settings, icon, value, color, pulse, glow, iconColorOverride }) {
  const pct = Math.max(0, Math.min(100, value))
  const offset = CIRC - (pct / 100) * CIRC
  return (
    <div
      className={`relative flex items-center justify-center flex-shrink-0 rounded-full border border-[#2c2e33] ${
        pulse ? 'nex-pulse' : ''
      }`}
      style={{
        width: RING_SIZE,
        height: RING_SIZE,
        background: flatSurface,
        boxShadow: glow ? `${flatShadow}, 0 0 14px ${color}90` : flatShadow,
      }}
    >
      <svg
        width={RING_SIZE}
        height={RING_SIZE}
        viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
        className="absolute inset-0 -rotate-90"
      >
        <circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={R}
          fill="none"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth={RING_STROKE}
        />
        <circle
          className="nex-ring-arc"
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={R}
          fill="none"
          stroke={color}
          strokeWidth={RING_STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
        />
      </svg>
      <Icon
        name={icon}
        className="relative w-[17px] h-[17px]"
        strokeWidth={2}
        style={{ color: iconColorOverride || settings.iconColor }}
      />
    </div>
  )
}

export default function StatusCluster({ settings: s, status }) {
  const rings = []

  if (s.showHealth) {
    rings.push({
      key: 'health',
      icon: 'heart',
      value: status.health,
      color: statColor(s, 'Health'),
      pulse: status.health <= 20,
    })
  }
  if (s.showArmor && status.armor > 0) {
    rings.push({ key: 'armor', icon: 'shield', value: status.armor, color: statColor(s, 'Armor') })
  }
  // Needs report -1 when no framework feeds them — hide silently (standalone).
  if (s.showHunger && status.hunger >= 0) {
    rings.push({ key: 'hunger', icon: 'food', value: status.hunger, color: statColor(s, 'Hunger'), pulse: status.hunger <= 15 })
  }
  if (s.showThirst && status.thirst >= 0) {
    rings.push({ key: 'thirst', icon: 'droplet', value: status.thirst, color: statColor(s, 'Thirst'), pulse: status.thirst <= 15 })
  }
  if (s.showStress && status.stress > 0) {
    rings.push({ key: 'stress', icon: 'brain', value: status.stress, color: statColor(s, 'Stress') })
  }
  if (s.showOxygen && status.underwater) {
    rings.push({ key: 'oxygen', icon: 'bubbles', value: status.oxygen, color: statColor(s, 'Oxygen'), pulse: status.oxygen <= 25 })
  }
  if (s.showStamina && status.stamina < 100) {
    rings.push({ key: 'stamina', icon: 'bolt', value: status.stamina, color: statColor(s, 'Stamina') })
  }
  if (s.showVoice) {
    // Ring shows the pma-voice proximity step (1/3, 2/3, 3/3). While
    // transmitting, the whole ring — arc, icon and glow — switches to the
    // dedicated "talking" color so it always reads at a glance, even when the
    // global icon color override is on.
    const mode = status.voiceMode > 0 ? status.voiceMode : 3
    const talking = status.talking
    rings.push({
      key: 'voice',
      icon: 'mic',
      value: (Math.min(3, mode) / 3) * 100,
      color: talking ? s.colorVoiceActive : statColor(s, 'Voice'),
      iconColorOverride: talking ? s.colorVoiceActive : undefined,
      glow: talking,
    })
  }

  return <div className="flex items-center gap-2.5">{rings.map((r) => <StatusRing key={r.key} settings={s} {...r} />)}</div>
}
