// Shared default settings. Mirrors Config.DefaultSettings in config.lua — the
// server holds the authoritative schema; this copy only drives the browser
// preview and keeps the UI responsive while edits are in flight.
export const DEFAULT_SETTINGS = {
  enabled: true,
  scale: 1.0,
  hudOpacity: 0.95,
  rounded: 14,

  statusX: 18.0, statusY: 93.0,
  vehicleX: 86.0, vehicleY: 88.0,
  locationX: 50.0, locationY: 5.5,

  showHealth: true, showArmor: true, showHunger: true, showThirst: true,
  showStress: true, showOxygen: true, showStamina: true, showVoice: true,

  showLocation: true, showCompass: true, showStreet: true,
  showPostal: true, showTime: true,

  showVehicle: true, showFuel: true, showEngine: true, showSeatbelt: true,
  speedUnit: 'mph',
  boatSpeedUnit: 'knots',
  altitudeUnit: 'ft',

  accent: '#7c3aed',
  accent2: '#22d3ee',
  useGlobalIconColor: false,
  iconColor: '#ffffff',
  colorHealth: '#f43f5e', colorArmor: '#38bdf8', colorHunger: '#f59e0b',
  colorThirst: '#22d3ee', colorStress: '#a78bfa', colorOxygen: '#60a5fa',
  colorStamina: '#34d399', colorVoice: '#e2e8f0',

  chEnabled: false,
  chMode: 'aiming',
  chStyle: 'cross',
  chLength: 7,
  chThickness: 2,
  chGap: 4,
  chDot: false,
  chDotSize: 2,
  chCircle: false,
  chCircleSize: 22,
  chOutline: true,
  chColor: '#ffffff',
  chOpacity: 1.0,
}

const HEX = /^#[0-9a-fA-F]{6}$/

const numClamp = (v, min, max, def) => {
  const n = Number(v)
  if (!Number.isFinite(n)) return def
  return Math.min(max, Math.max(min, n))
}
const oneOf = (v, list, def) => (list.includes(v) ? v : def)
const hex = (v, def) => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : def)

export function mergeSettings(base, patch) {
  return { ...DEFAULT_SETTINGS, ...(base || {}), ...(patch || {}) }
}

// Client-side mirror of the server schema — keeps the live preview inside the
// same bounds the server will enforce (the server still re-clamps everything).
export function clampSettings(s) {
  const d = DEFAULT_SETTINGS
  const out = { ...s }
  out.scale = numClamp(s.scale, 0.5, 2.0, d.scale)
  out.hudOpacity = numClamp(s.hudOpacity, 0.2, 1.0, d.hudOpacity)
  out.rounded = numClamp(s.rounded, 0, 28, d.rounded)
  out.statusX = numClamp(s.statusX, 1, 99, d.statusX)
  out.statusY = numClamp(s.statusY, 1, 99, d.statusY)
  out.vehicleX = numClamp(s.vehicleX, 1, 99, d.vehicleX)
  out.vehicleY = numClamp(s.vehicleY, 1, 99, d.vehicleY)
  out.locationX = numClamp(s.locationX, 1, 99, d.locationX)
  out.locationY = numClamp(s.locationY, 1, 99, d.locationY)
  out.speedUnit = oneOf(s.speedUnit, ['mph', 'kmh'], d.speedUnit)
  out.boatSpeedUnit = oneOf(s.boatSpeedUnit, ['knots', 'mph', 'kmh'], d.boatSpeedUnit)
  out.altitudeUnit = oneOf(s.altitudeUnit, ['ft', 'm'], d.altitudeUnit)
  out.accent = hex(s.accent, d.accent)
  out.accent2 = hex(s.accent2, d.accent2)
  out.iconColor = hex(s.iconColor, d.iconColor)
  for (const k of ['Health', 'Armor', 'Hunger', 'Thirst', 'Stress', 'Oxygen', 'Stamina', 'Voice']) {
    out[`color${k}`] = hex(s[`color${k}`], d[`color${k}`])
  }
  out.chMode = oneOf(s.chMode, ['aiming', 'always'], d.chMode)
  out.chStyle = oneOf(s.chStyle, ['cross', 'dot', 'circle', 'tshape'], d.chStyle)
  out.chLength = numClamp(s.chLength, 1, 30, d.chLength)
  out.chThickness = numClamp(s.chThickness, 1, 10, d.chThickness)
  out.chGap = numClamp(s.chGap, 0, 30, d.chGap)
  out.chDotSize = numClamp(s.chDotSize, 1, 10, d.chDotSize)
  out.chCircleSize = numClamp(s.chCircleSize, 6, 80, d.chCircleSize)
  out.chColor = hex(s.chColor, d.chColor)
  out.chOpacity = numClamp(s.chOpacity, 0.1, 1.0, d.chOpacity)
  return out
}

// Speed helpers — the Lua client always sends raw m/s.
export const SPEED = {
  mph: { factor: 2.236936, label: 'MPH' },
  kmh: { factor: 3.6, label: 'KM/H' },
  knots: { factor: 1.943844, label: 'KTS' },
}
export const ALTITUDE = {
  ft: { factor: 3.28084, label: 'FT' },
  m: { factor: 1, label: 'M' },
}
export function cardinal(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8]
}
