// UI strings with English defaults. Any key missing from a shipped translation
// falls back to these values so the editor never renders an empty label.

export const UI_DEFAULTS = {
  title: 'HUD Settings',
  tabs: {
    general: 'General',
    status: 'Status',
    vehicle: 'Vehicle',
    crosshair: 'Crosshair',
    colors: 'Colors',
    postal: 'Postal',
    position: 'Position',
  },
  general: {
    enabled: 'HUD enabled',
    enabled_hint: 'Master switch for every element',
    scale: 'Scale',
    opacity: 'Opacity',
    radius: 'Corner radius',
    compass: 'Show compass',
    street: 'Show street & zone',
    location: 'Show location bar',
    minimap: 'Minimap border',
    minimap_hint: 'Black frame around the game minimap',
  },
  status: {
    desc: 'Toggle each status ring. Rings with no data (no framework feeding them) hide automatically.',
    health: 'Health',
    armor: 'Armor',
    hunger: 'Hunger',
    thirst: 'Thirst',
    stress: 'Stress',
    oxygen: 'Oxygen',
    oxygen_hint: 'Only shows while diving',
    stamina: 'Stamina',
    stamina_hint: 'Only shows while drained',
    voice: 'Voice',
    voice_active: 'Voice (talking)',
  },
  vehicle: {
    enabled: 'Vehicle HUD',
    enabled_hint: 'Speed, gear and RPM while driving',
    fuel: 'Show fuel',
    engine: 'Show engine health',
    seatbelt: 'Seatbelt warning',
    seatbelt_hint: 'Pulses red until you buckle up',
    speed_unit: 'Speed unit',
    boat_unit: 'Boat speed unit',
    altitude_unit: 'Altitude unit',
    desc: 'Boats gain depth, heading and anchor state. Helicopters and planes gain altitude (ASL & AGL), rotor health and landing gear.',
  },
  crosshair: {
    enabled: 'Custom crosshair',
    enabled_hint: 'Replaces the game reticle',
    mode: 'Visibility',
    mode_aiming: 'While aiming',
    mode_always: 'Always',
    style: 'Style',
    style_cross: 'Cross',
    style_dot: 'Dot',
    style_circle: 'Circle',
    style_tshape: 'T-Shape',
    length: 'Arm length',
    thickness: 'Thickness',
    gap: 'Center gap',
    dot: 'Center dot',
    dot_size: 'Dot size',
    circle: 'Outer circle',
    circle_size: 'Circle size',
    outline: 'Outline',
    outline_hint: 'Dark edge keeps it visible on bright scenes',
    color: 'Color',
    opacity: 'Opacity',
    preview: 'Live preview in the center of the screen while this tab is open.',
  },
  colors: {
    global: 'Single color for all icons',
    global_hint: 'Overrides the per-status colors below',
    icon_color: 'Icon color',
    per_status: 'Per-status colors',
  },
  postal: {
    mark: 'Mark nearest postal',
    mark_hint: 'Sets a route to the closest postal',
    mark_btn: 'Set route',
    clear: 'Clear route',
    clear_hint: 'Removes the active postal route',
    clear_btn: 'Clear',
    marked: 'Route set to postal',
    none: 'No postal data loaded',
    cmd_hint: 'Tip: /postal <code> routes to any postal, /postal clears it.',
  },
  position: {
    desc: 'Clusters are placed as a percentage of the screen, so they scale with any resolution. The location bar docks itself above the minimap.',
    status_h: 'Status — horizontal',
    status_v: 'Status — vertical',
    vehicle_h: 'Vehicle — horizontal',
    vehicle_v: 'Vehicle — vertical',
    move: 'Move on screen',
    move_hint: 'Drag each HUD cluster anywhere with your mouse',
    drag_mode: 'Drag mode',
  },
  vehcontrol: {
    title: 'Vehicle Controls',
    engine: 'Engine',
    engine_on: 'Running',
    engine_off: 'Off',
    doors: 'Doors',
    windows: 'Windows',
    seats: 'Seats',
    fl: 'Front L',
    fr: 'Front R',
    rl: 'Rear L',
    rr: 'Rear R',
    hood: 'Hood',
    trunk: 'Trunk',
    seat_driver: 'Driver',
    seat_front: 'Passenger',
    seat_rl: 'Rear L',
    seat_rr: 'Rear R',
    seat_n: 'Seat',
  },
  toolbar: {
    text: 'Drag any HUD cluster to reposition it',
    save: 'Done',
    cancel: 'Cancel',
  },
  footer: {
    reset: 'Reset defaults',
    save: 'Save',
  },
}

function lookup(obj, path) {
  let cur = obj
  for (const part of path.split('.')) {
    if (cur == null || typeof cur !== 'object') return undefined
    cur = cur[part]
  }
  return typeof cur === 'string' ? cur : undefined
}

export function createT(locale) {
  return (key) => lookup(locale || {}, key) ?? lookup(UI_DEFAULTS, key) ?? key
}
