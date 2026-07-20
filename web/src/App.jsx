import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_SETTINGS, mergeSettings, clampSettings } from './config.js'
import { createT } from './locale.js'
import { nui, isBrowser } from './nui.js'
import { Cluster, MinimapBorder } from './components/hud/common.jsx'
import StatusCluster from './components/hud/StatusCluster.jsx'
import VehicleCluster from './components/hud/VehicleCluster.jsx'
import LocationBar from './components/hud/LocationBar.jsx'
import Crosshair from './components/hud/Crosshair.jsx'
import SettingsPanel from './components/SettingsPanel.jsx'
import VehicleControl from './components/VehicleControl.jsx'
import DragToolbar from './components/DragToolbar.jsx'

const EMPTY_STATUS = {
  health: 100, armor: 0, hunger: -1, thirst: -1, stress: -1,
  oxygen: 100, underwater: false, stamina: 100, talking: false, voiceMode: 0,
}
const EMPTY_VEHICLE = { inVehicle: false }
const EMPTY_LOCATION = { street: '', zone: '', heading: 0 }
// Fallback minimap rect (screen fractions) until the client sends the real
// one; also what the browser preview uses.
const DEFAULT_MINIMAP = { x: 0.0165, y: 0.768, w: 0.1405, h: 0.1762 }

// Browser preview data so `npm run dev` shows the full HUD.
const MOCK_STATUS = {
  health: 78, armor: 45, hunger: 62, thirst: 38, stress: 22,
  oxygen: 100, underwater: false, stamina: 84, talking: true, voiceMode: 2,
}
const MOCK_VEHICLE = {
  inVehicle: true, kind: 'car', speed: 28.5, rpm: 0.62, gear: 3,
  fuel: 64, engine: 92, seatbelt: false, heading: 224,
}
const MOCK_LOCATION = {
  street: 'Vespucci Blvd', zone: 'Little Seoul', heading: 224,
}
// Sample vehicle shown while repositioning clusters outside a vehicle.
const DRAG_SAMPLE_VEHICLE = MOCK_VEHICLE

export default function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [status, setStatus] = useState(isBrowser ? MOCK_STATUS : EMPTY_STATUS)
  const [vehicle, setVehicle] = useState(isBrowser ? MOCK_VEHICLE : EMPTY_VEHICLE)
  const [location, setLocation] = useState(isBrowser ? MOCK_LOCATION : EMPTY_LOCATION)
  const [aiming, setAiming] = useState(false)
  const [visible, setVisible] = useState(true)
  const [panelOpen, setPanelOpen] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [moving, setMoving] = useState(false)
  const [crosshairPreview, setCrosshairPreview] = useState(false)
  const [postalState, setPostalState] = useState('')
  const [vehControl, setVehControl] = useState(null)
  const [minimap, setMinimap] = useState(DEFAULT_MINIMAP)

  const t = useMemo(() => createT(null), [])

  // Baseline to restore when the player cancels; guard so live server syncs
  // don't clobber an open editing session.
  const baseline = useRef(DEFAULT_SETTINGS)
  const editingRef = useRef(false)
  editingRef.current = panelOpen || editMode

  const patch = useCallback((p) => setSettings((c) => clampSettings({ ...c, ...p })), [])

  // ---- Dev preview: open the panel in a plain browser so the UI is visible ----
  useEffect(() => {
    if (!isBrowser) return
    baseline.current = DEFAULT_SETTINGS
    setPanelOpen(true)
  }, [])

  // ---- Handshake: tell Lua the page is ready so it pulls settings ----
  useEffect(() => {
    if (isBrowser) return
    nui('nexdev_hud:ready')
  }, [])

  // ---- Messages from the Lua client ----
  useEffect(() => {
    const onMessage = (e) => {
      const d = e.data || {}
      switch (d.action) {
        case 'hud:settings':
          // The server's sanitized copy. Ignore while actively editing.
          if (!editingRef.current) {
            const merged = mergeSettings(DEFAULT_SETTINGS, d.data)
            baseline.current = merged
            setSettings(merged)
          } else {
            baseline.current = mergeSettings(DEFAULT_SETTINGS, d.data)
          }
          break
        case 'hud:status':
          setStatus(d.data)
          break
        case 'hud:vehicle':
          setVehicle(d.data)
          break
        case 'hud:location':
          setLocation(d.data)
          break
        case 'hud:minimap':
          setMinimap(d.data)
          break
        case 'hud:aiming':
          setAiming(!!d.data)
          break
        case 'hud:visible':
          setVisible(!!d.data)
          break
        case 'hud:openMenu':
          baseline.current = settingsRef.current
          setPostalState('')
          setEditMode(false)
          setVehControl(null)
          setPanelOpen(true)
          break
        case 'hud:openVehControl':
          setVehControl(d.data)
          break
        case 'hud:vehControlState':
          setVehControl((prev) => (prev ? d.data : prev))
          break
        case 'hud:closeVehControl':
          setVehControl(null)
          break
        default:
          break
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // Latest settings for the openMenu baseline without re-binding the listener.
  const settingsRef = useRef(settings)
  settingsRef.current = settings

  // ---- ESC closes panel / cancels drag ----
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (editMode) cancelDrag()
      else if (panelOpen) closePanel(true)
      else if (vehControl) closeVehControl()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // ---- Panel actions ----
  const closePanel = (revert) => {
    if (revert) setSettings(baseline.current)
    setPanelOpen(false)
    setEditMode(false)
    setCrosshairPreview(false)
    nui('nexdev_hud:close')
  }

  const saveSettings = () => {
    baseline.current = settings
    setPanelOpen(false)
    setEditMode(false)
    setCrosshairPreview(false)
    // The Lua client forwards this to the server, which validates, persists
    // and echoes the sanitized copy back through hud:settings.
    nui('nexdev_hud:save', { settings })
  }

  const resetDefaults = () => setSettings(DEFAULT_SETTINGS)

  // ---- Vehicle control panel ----
  const closeVehControl = () => {
    setVehControl(null)
    nui('nexdev_hud:closeVehControl')
  }
  const vehAction = async (payload) => {
    const res = await nui('nexdev_hud:vehAction', payload)
    if (res && res.state) setVehControl(res.state)
  }

  const markPostal = async () => {
    const res = await nui('nexdev_hud:markNearestPostal')
    if (res && res.code) setPostalState(`${t('postal.marked')} ${res.code}`)
    else setPostalState(t('postal.none'))
  }
  const clearPostal = () => {
    nui('nexdev_hud:clearPostal')
    setPostalState('')
  }

  // ---- Drag mode (all three clusters) ----
  const enterDrag = () => {
    setPanelOpen(false)
    setEditMode(true)
  }
  const dragBaseline = useRef(null)
  useEffect(() => {
    if (editMode) {
      const s = settingsRef.current
      dragBaseline.current = {
        statusX: s.statusX, statusY: s.statusY,
        vehicleX: s.vehicleX, vehicleY: s.vehicleY,
      }
    } else {
      setMoving(false)
    }
  }, [editMode])

  const draggingCluster = useRef(null)
  useEffect(() => {
    if (!editMode) return
    const move = (e) => {
      const key = draggingCluster.current
      if (!key) return
      const xPct = Math.min(99, Math.max(1, (e.clientX / window.innerWidth) * 100))
      const yPct = Math.min(99, Math.max(1, (e.clientY / window.innerHeight) * 100))
      patch({ [`${key}X`]: xPct, [`${key}Y`]: yPct })
    }
    const up = () => {
      if (!draggingCluster.current) return
      draggingCluster.current = null
      setMoving(false)
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
  }, [editMode, patch])

  const startDrag = (key) => (e) => {
    e.preventDefault()
    draggingCluster.current = key
    setMoving(true)
  }

  const saveDrag = () => {
    setEditMode(false)
    setPanelOpen(true)
  }
  const cancelDrag = () => {
    if (dragBaseline.current) patch(dragBaseline.current)
    setEditMode(false)
    setPanelOpen(true)
  }

  // ---- Visibility ----
  const s = settings
  const hudShown = editMode || panelOpen || (visible && s.enabled)
  const vehicleData = vehicle.inVehicle ? vehicle : editMode ? DRAG_SAMPLE_VEHICLE : null
  const showVehicleCluster = s.showVehicle && vehicleData != null

  return (
    <div className={`relative h-full w-full ${isBrowser ? 'browser-bg' : ''}`} style={{ opacity: 1 }}>
      {/* HUD clusters — always mounted so visibility fades instead of popping */}
      <div style={{ opacity: s.hudOpacity }}>
        <Cluster
          x={s.statusX}
          y={s.statusY}
          scale={s.scale}
          hidden={!hudShown}
          editMode={editMode}
          onDragStart={startDrag('status')}
        >
          <StatusCluster settings={s} status={status} />
        </Cluster>

        {showVehicleCluster && (
          <Cluster
            x={s.vehicleX}
            y={s.vehicleY}
            scale={s.scale}
            hidden={!hudShown}
            editMode={editMode}
            onDragStart={startDrag('vehicle')}
          >
            <VehicleCluster settings={s} vehicle={vehicleData} />
          </Cluster>
        )}

        {/* Location bar docks above the minimap, left-aligned with it */}
        {s.showLocation && (
          <div
            className="pointer-events-none absolute"
            style={{
              left: `${minimap.x * 100}%`,
              top: `calc(${minimap.y * 100}% - 10px)`,
              transform: `translateY(-100%) scale(${s.scale})`,
              transformOrigin: 'bottom left',
              opacity: hudShown ? 1 : 0,
              transition: 'opacity 400ms ease',
            }}
          >
            <LocationBar settings={s} location={location} />
          </div>
        )}

        {s.minimapBorder && hudShown && <MinimapBorder rect={minimap} />}
      </div>

      {/* Crosshair — NUI-drawn, so it costs zero game-thread time */}
      {hudShown && !panelOpen && !editMode && <Crosshair settings={s} aiming={aiming} />}
      {panelOpen && crosshairPreview && <Crosshair settings={s} aiming forcePreview />}

      {editMode && <DragToolbar t={t} onSave={saveDrag} onCancel={cancelDrag} dimmed={moving} />}

      {vehControl && !panelOpen && !editMode && (
        <VehicleControl state={vehControl} t={t} onAction={vehAction} onClose={closeVehControl} />
      )}

      {panelOpen && (
        <SettingsPanel
          config={s}
          t={t}
          set={patch}
          onSave={saveSettings}
          onReset={resetDefaults}
          onClose={() => closePanel(true)}
          onEnterDrag={enterDrag}
          onMarkPostal={markPostal}
          onClearPostal={clearPostal}
          postalState={postalState}
          onCrosshairTab={setCrosshairPreview}
        />
      )}
    </div>
  )
}
