# nexdev_hud

A fully per-player-customizable FiveM HUD in the nex design system: Inter,
Mantine dark-gray settings panel, and flat dark overlay cards (#1a1b1e surface,
#2c2e33 hairline borders, neutral shadows — no gradients).

## Features

- **Status rings** — health, armor, hunger, thirst, stress, oxygen (while
  diving), stamina (while drained) and voice (switches to its own "talking"
  color while transmitting, ring shows the pma-voice proximity step). Rings
  without data hide automatically.
- **Minimap integration** — black frame drawn around the game minimap
  (toggleable), with the compass/location bar docked directly above it at any
  resolution or safezone setting.
- **Vehicle HUD with per-class layouts** — glassy speedometer card (240° speed
  arc + inner RPM arc, gear in the dial) plus per-class stats:
  - *Cars*: fuel, engine health, pulsing seatbelt warning
  - *Boats*: knots (or MPH/KM/H), water depth under keel, anchor state, heading
  - *Helicopters*: altitude ASL & AGL, heading, main-rotor health
  - *Planes*: altitude ASL & AGL, heading, landing-gear state
- **Vehicle control panel** (`/vehcontrol`, default key **K**) — engine on/off
  (driver only), all six doors, windows, and seat switching with live
  occupancy. The game's automatic passenger→driver seat shuffle is blocked, so
  the panel is the only way to change seats.
- **Custom crosshair builder** — cross / dot / circle / T-shape, arm length,
  thickness, center gap, dot, outer circle, outline, color and opacity, shown
  always or only while aiming. Live preview while the tab is open. Rendered
  entirely in the NUI (zero game-thread cost); the default reticle is hidden
  only while a firearm is drawn.
- **Postals** — `/postal <code>` sets a route (auto-clears on arrival),
  `/postal` clears, plus one-click "mark nearest postal" in the menu.
- **Icon & color control** — a single global icon color, or per-status ring
  colors, including a dedicated "talking" color for the mic ring.
- **Per-player settings** — every toggle, unit, color, crosshair parameter and
  cluster position is saved **server-side per license** and restored on join.
- **Drag mode** — drag the status and vehicle clusters anywhere on screen, or
  fine-tune with percentage sliders (resolution independent); the location bar
  stays docked to the minimap.

Open the menu with `/hud` (default key **F7**) and the vehicle panel with
`/vehcontrol` (default key **K**). Both keys are per-player rebindable in
Settings → Key Bindings → FiveM; with ox_lib installed they register through
`lib.addKeybind`, otherwise they fall back to `RegisterKeyMapping`. If you do
not run ox_lib, remove the `@ox_lib/init.lua` line from `fxmanifest.lua`.

## Installation

1. Drop the resource in your resources folder as `nexdev_hud`.
2. `ensure nexdev_hud` (the NUI is pre-built in `web/build`).
3. **Postals**: `data/postals.json` ships with placeholder sample points only.
   Replace it with a full postal file (any nearest-postal style resource);
   both `{ "code": "...", "x": ..., "y": ... }` and `{ "postal": ... }` key
   styles are accepted.

### Framework

`Config.Framework = 'auto'` detects `qbx_core`, `qb-core` or `es_extended` for
hunger/thirst/stress. Standalone servers can push values themselves:

```lua
TriggerEvent('nexdev_hud:client:setNeed', 'hunger', 74)
exports.nexdev_hud:setSeatbelt(true) -- or TriggerEvent('nexdev_hud:client:setSeatbelt', true)
```

`seatbelt:client:ToggleSeatbelt` (qb-smallresources) is also handled.

## Performance

- Status loop **250 ms**, vehicle loop **150 ms** (only while in a vehicle),
  location/postal loop **1000 ms** — all intervals configurable in `config.lua`.
  The vehicle control panel adds a 500 ms state refresh only while it is open.
- Every NUI push is change-detected; an idle player generates **zero** messages.
- The only per-frame thread hides the default reticle, and it runs **only**
  while the custom crosshair is enabled *and* a firearm is drawn.

## Security model

- The only client→server events are `requestSettings` and `saveSettings`.
- `saveSettings` is rate-limited (1 per 2 s) and validated field-by-field
  against a strict schema (`server/main.lua`): unknown keys dropped, types
  enforced, numbers clamped, colors must match `#rrggbb`, enums allowlisted.
- The server persists and **echoes back only the sanitized copy** — the client
  renders what the server confirms, never its own raw edit.
- Saved settings are re-sanitized on load, so schema changes migrate old saves.
- Postal routing is purely client-side (no server trust involved).

## Rebuilding the UI

```bash
cd web
npm install
npm run build   # outputs to web/build (referenced by fxmanifest)
npm run dev     # browser preview with mock HUD data
```
