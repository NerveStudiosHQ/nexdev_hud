import { useState } from 'react'
import { createT } from '../locale.js'
import { Icon } from './controls.jsx'

const DOORS = [
  { i: 0, l: 'fl' },
  { i: 1, l: 'fr' },
  { i: 2, l: 'rl' },
  { i: 3, l: 'rr' },
  { i: 4, l: 'hood' },
  { i: 5, l: 'trunk' },
]
const WINDOWS = [
  { i: 0, l: 'fl' },
  { i: 1, l: 'fr' },
  { i: 2, l: 'rl' },
  { i: 3, l: 'rr' },
]

function seatLabel(t, idx) {
  if (idx === -1) return t('vehcontrol.seat_driver')
  if (idx === 0) return t('vehcontrol.seat_front')
  if (idx === 1) return t('vehcontrol.seat_rl')
  if (idx === 2) return t('vehcontrol.seat_rr')
  return `${t('vehcontrol.seat_n')} ${idx + 2}`
}

function CtlButton({ active, disabled, onClick, children, className = '' }) {
  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] border px-2 text-[12px] font-medium transition-colors ${
        active
          ? 'border-white bg-white font-semibold text-black'
          : 'border-[#373a40] bg-[#25262b] text-[#c1c2c5] hover:bg-[#2c2e33] hover:text-white'
      } ${disabled ? 'opacity-40 pointer-events-none' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

function Section({ title, cols = 3, children }) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#909296]">
        {title}
      </p>
      <div className={`grid gap-1.5 ${cols === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>{children}</div>
    </div>
  )
}

/**
 * Vehicle control panel: engine, doors, windows and seat switching.
 * The Lua side blocks the game's automatic seat shuffle, so this panel is
 * the only way to move between seats. `state` comes from the client
 * (engine/doors/seats) and refreshes after every action; window positions are
 * not readable from the game, so those are tracked locally as toggles.
 */
export default function VehicleControl({ state, t = createT(null), onAction, onClose }) {
  const [windowsDown, setWindowsDown] = useState([false, false, false, false])

  const isDriver = state.seats?.some((s) => s.mine && s.index === -1)

  const toggleWindow = (i) => {
    const down = !windowsDown[i]
    setWindowsDown((w) => w.map((v, idx) => (idx === i ? down : v)))
    onAction({ action: 'window', index: i, down })
  }

  return (
    <div className="pointer-events-auto absolute right-6 top-1/2 z-50 w-[300px] -translate-y-1/2">
      <div className="nex-panel-in flex flex-col gap-3.5 rounded-[12px] border border-[#2c2e33] bg-[#1a1b1e] p-4 text-[#c1c2c5] shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon name="car" className="h-4 w-4 text-white" strokeWidth={1.75} />
            <span className="text-[14px] font-semibold text-white">{t('vehcontrol.title')}</span>
          </div>
          <div
            onClick={onClose}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] text-[#909296] transition-colors hover:bg-[#25262b] hover:text-white"
          >
            <Icon name="close" className="h-4 w-4" />
          </div>
        </div>

        {/* Engine — driver only */}
        <Section title={t('vehcontrol.engine')} cols={2}>
          <CtlButton
            active={state.engine}
            disabled={!isDriver}
            onClick={() => onAction({ action: 'engine' })}
            className="col-span-2"
          >
            <span
              className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${
                state.engine ? 'bg-black' : 'bg-[#909296]'
              }`}
            />
            {state.engine ? t('vehcontrol.engine_on') : t('vehcontrol.engine_off')}
          </CtlButton>
        </Section>

        {/* Doors */}
        <Section title={t('vehcontrol.doors')}>
          {DOORS.map((d) => (
            <CtlButton
              key={d.i}
              active={state.doors?.[d.i]}
              onClick={() => onAction({ action: 'door', index: d.i })}
            >
              {t(`vehcontrol.${d.l}`)}
            </CtlButton>
          ))}
        </Section>

        {/* Windows */}
        <Section title={t('vehcontrol.windows')} cols={2}>
          {WINDOWS.map((w) => (
            <CtlButton key={w.i} active={windowsDown[w.i]} onClick={() => toggleWindow(w.i)}>
              {t(`vehcontrol.${w.l}`)}
            </CtlButton>
          ))}
        </Section>

        {/* Seats */}
        <Section title={t('vehcontrol.seats')} cols={2}>
          {(state.seats || []).map((seat) => (
            <CtlButton
              key={seat.index}
              active={seat.mine}
              disabled={seat.occupied && !seat.mine}
              onClick={() => onAction({ action: 'seat', index: seat.index })}
            >
              {seatLabel(t, seat.index)}
            </CtlButton>
          ))}
        </Section>
      </div>
    </div>
  )
}
