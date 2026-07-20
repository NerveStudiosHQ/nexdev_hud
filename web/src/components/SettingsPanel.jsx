import { useEffect, useRef, useState } from 'react'
import { createT } from '../locale.js'
import {
  Icon,
  Card,
  Row,
  Segmented,
  SegmentedSmall,
  Toggle,
  Slider,
  ColorField,
  PrimaryButton,
  OutlineButton,
} from './controls.jsx'

const TABS = [
  { id: 'general', icon: 'sliders' },
  { id: 'status', icon: 'heart' },
  { id: 'vehicle', icon: 'car' },
  { id: 'crosshair', icon: 'crosshair' },
  { id: 'colors', icon: 'palette' },
  { id: 'postal', icon: 'pin' },
  { id: 'position', icon: 'move' },
]

/* Mantine NavLink: flat row, raised neutral background when active. */
function TabItem({ icon, label, active, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 h-10 px-3 rounded-[8px] cursor-pointer transition-colors ${
        active ? 'bg-[#2c2e33] text-white' : 'text-[#909296] hover:bg-[#25262b] hover:text-[#c1c2c5]'
      }`}
    >
      <Icon name={icon} className="w-[18px] h-[18px] flex-shrink-0" strokeWidth={1.75} />
      <span className="text-[14px] font-medium">{label}</span>
    </div>
  )
}

const STATUS_ROWS = [
  { key: 'showHealth', label: 'health', icon: 'heart' },
  { key: 'showArmor', label: 'armor', icon: 'shield' },
  { key: 'showHunger', label: 'hunger', icon: 'food' },
  { key: 'showThirst', label: 'thirst', icon: 'droplet' },
  { key: 'showStress', label: 'stress', icon: 'brain' },
  { key: 'showOxygen', label: 'oxygen', icon: 'bubbles', hint: 'oxygen_hint' },
  { key: 'showStamina', label: 'stamina', icon: 'bolt', hint: 'stamina_hint' },
  { key: 'showVoice', label: 'voice', icon: 'mic' },
]

const COLOR_ROWS = [
  { key: 'colorHealth', label: 'health' },
  { key: 'colorArmor', label: 'armor' },
  { key: 'colorHunger', label: 'hunger' },
  { key: 'colorThirst', label: 'thirst' },
  { key: 'colorStress', label: 'stress' },
  { key: 'colorOxygen', label: 'oxygen' },
  { key: 'colorStamina', label: 'stamina' },
  { key: 'colorVoice', label: 'voice' },
]

export default function SettingsPanel({
  config,
  t = createT(null),
  set,
  onSave,
  onReset,
  onClose,
  onEnterDrag,
  onMarkPostal,
  onClearPostal,
  postalState,
  onCrosshairTab,
}) {
  const contentRef = useRef(null)

  // Tab switching runs in two phases: the sidebar highlights the target
  // immediately, the old content plays its exit animation, then the content
  // swaps and plays the entrance. targetRef always holds the latest click so
  // rapid switching settles on the right tab.
  const [activeTab, setActiveTab] = useState('general')
  const [shownTab, setShownTab] = useState('general')
  const [tabAnim, setTabAnim] = useState('in')
  const targetRef = useRef('general')

  const switchTab = (id) => {
    if (id === targetRef.current) return
    targetRef.current = id
    setActiveTab(id)
    setTabAnim('out')
    setTimeout(() => {
      setShownTab(targetRef.current)
      setTabAnim('in')
      contentRef.current?.scrollTo({ top: 0 })
    }, 140)
  }

  // The crosshair tab shows a live center-screen preview while open.
  useEffect(() => {
    onCrosshairTab?.(activeTab === 'crosshair')
  }, [activeTab, onCrosshairTab])

  // Peek: while a slider is being dragged the panel fades out so the live
  // HUD is fully visible; it returns solid on release.
  const [peek, setPeek] = useState(false)
  const startPeek = () => setPeek(true)
  useEffect(() => {
    if (!peek) return
    const end = () => setPeek(false)
    window.addEventListener('mouseup', end)
    window.addEventListener('blur', end)
    return () => {
      window.removeEventListener('mouseup', end)
      window.removeEventListener('blur', end)
    }
  }, [peek])

  return (
    <div className="pointer-events-auto absolute inset-0 flex items-center justify-center p-6">
      <div
        className={`nex-panel-in relative w-[800px] max-w-full flex flex-col overflow-hidden rounded-[12px] border border-[#2c2e33] bg-[#1a1b1e] text-[#c1c2c5] shadow-[0_20px_60px_rgba(0,0,0,0.65)] transition-opacity duration-200 ease-out ${
          peek ? 'opacity-[0.15]' : 'opacity-100'
        }`}
        style={{ height: 'min(520px, 88vh)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-[56px] px-4 border-b border-[#2c2e33] bg-[#141517] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#25262b] border border-[#373a40]">
              <Icon name="gauge" className="w-4 h-4 text-white" strokeWidth={1.75} />
            </div>
            <span className="text-[14px] font-semibold text-white whitespace-nowrap">{t('title')}</span>
          </div>
          <div
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#909296] cursor-pointer hover:bg-[#25262b] hover:text-white transition-colors"
          >
            <Icon name="close" className="w-4 h-4" />
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 min-h-0">
          {/* Sidebar */}
          <div className="relative w-[212px] flex-shrink-0 flex flex-col border-r border-[#2c2e33] bg-[#141517] p-3">
            <div className="flex flex-col gap-1">
              {TABS.map((tab) => (
                <TabItem
                  key={tab.id}
                  icon={tab.icon}
                  label={t(`tabs.${tab.id}`)}
                  active={activeTab === tab.id}
                  onClick={() => switchTab(tab.id)}
                />
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="relative flex-1 flex flex-col min-w-0">
            <div
              key={shownTab}
              ref={contentRef}
              className={`${tabAnim === 'out' ? 'nex-tab-out' : 'nex-tab-in'} flex-1 overflow-y-auto [scrollbar-gutter:stable] px-5 pt-5 pb-4 flex flex-col gap-3 min-h-0`}
            >
              {shownTab === 'general' && (
                <>
                  <Card>
                    <Row label={t('general.enabled')} hint={t('general.enabled_hint')}>
                      <Toggle checked={config.enabled} onChange={(v) => set({ enabled: v })} />
                    </Row>
                    <Row label={t('general.scale')}>
                      <Slider value={config.scale} min={0.5} max={2} step={0.05} onChange={(v) => set({ scale: v })} onDragStart={startPeek} format={(v) => `${v.toFixed(2)}x`} />
                    </Row>
                    <Row label={t('general.opacity')}>
                      <Slider value={config.hudOpacity} min={0.2} max={1} step={0.02} onChange={(v) => set({ hudOpacity: v })} onDragStart={startPeek} format={(v) => `${Math.round(v * 100)}%`} />
                    </Row>
                    <Row label={t('general.radius')}>
                      <Slider value={config.rounded} min={0} max={28} step={1} onChange={(v) => set({ rounded: v })} onDragStart={startPeek} format={(v) => `${v}px`} />
                    </Row>
                  </Card>
                  <Card>
                    <Row label={t('general.location')}>
                      <Toggle checked={config.showLocation} onChange={(v) => set({ showLocation: v })} />
                    </Row>
                    <Row label={t('general.compass')}>
                      <Toggle checked={config.showCompass} onChange={(v) => set({ showCompass: v })} />
                    </Row>
                    <Row label={t('general.street')}>
                      <Toggle checked={config.showStreet} onChange={(v) => set({ showStreet: v })} />
                    </Row>
                    <Row label={t('general.time')} hint={t('general.time_hint')}>
                      <Toggle checked={config.showTime} onChange={(v) => set({ showTime: v })} />
                    </Row>
                  </Card>
                </>
              )}

              {shownTab === 'status' && (
                <>
                  <p className="px-1 text-[12px] leading-relaxed text-[#909296]">{t('status.desc')}</p>
                  <Card>
                    {STATUS_ROWS.map((row) => (
                      <Row
                        key={row.key}
                        label={
                          <span className="flex items-center gap-2.5">
                            <Icon name={row.icon} className="w-4 h-4 text-[#909296]" strokeWidth={1.75} />
                            {t(`status.${row.label}`)}
                          </span>
                        }
                        hint={row.hint ? t(`status.${row.hint}`) : undefined}
                      >
                        <Toggle checked={config[row.key]} onChange={(v) => set({ [row.key]: v })} />
                      </Row>
                    ))}
                  </Card>
                </>
              )}

              {shownTab === 'vehicle' && (
                <>
                  <p className="px-1 text-[12px] leading-relaxed text-[#909296]">{t('vehicle.desc')}</p>
                  <Card>
                    <Row label={t('vehicle.enabled')} hint={t('vehicle.enabled_hint')}>
                      <Toggle checked={config.showVehicle} onChange={(v) => set({ showVehicle: v })} />
                    </Row>
                    <Row label={t('vehicle.fuel')}>
                      <Toggle checked={config.showFuel} onChange={(v) => set({ showFuel: v })} />
                    </Row>
                    <Row label={t('vehicle.engine')}>
                      <Toggle checked={config.showEngine} onChange={(v) => set({ showEngine: v })} />
                    </Row>
                    <Row label={t('vehicle.seatbelt')} hint={t('vehicle.seatbelt_hint')}>
                      <Toggle checked={config.showSeatbelt} onChange={(v) => set({ showSeatbelt: v })} />
                    </Row>
                  </Card>
                  <Card>
                    <Row label={t('vehicle.speed_unit')}>
                      <SegmentedSmall
                        value={config.speedUnit}
                        onChange={(v) => set({ speedUnit: v })}
                        options={[
                          { value: 'mph', label: 'MPH' },
                          { value: 'kmh', label: 'KM/H' },
                        ]}
                      />
                    </Row>
                    <Row label={t('vehicle.boat_unit')}>
                      <SegmentedSmall
                        value={config.boatSpeedUnit}
                        onChange={(v) => set({ boatSpeedUnit: v })}
                        options={[
                          { value: 'knots', label: 'KTS' },
                          { value: 'mph', label: 'MPH' },
                          { value: 'kmh', label: 'KM/H' },
                        ]}
                      />
                    </Row>
                    <Row label={t('vehicle.altitude_unit')}>
                      <SegmentedSmall
                        value={config.altitudeUnit}
                        onChange={(v) => set({ altitudeUnit: v })}
                        options={[
                          { value: 'ft', label: 'FT' },
                          { value: 'm', label: 'M' },
                        ]}
                      />
                    </Row>
                  </Card>
                </>
              )}

              {shownTab === 'crosshair' && (
                <>
                  <p className="px-1 text-[12px] leading-relaxed text-[#909296]">{t('crosshair.preview')}</p>
                  <Card>
                    <Row label={t('crosshair.enabled')} hint={t('crosshair.enabled_hint')}>
                      <Toggle checked={config.chEnabled} onChange={(v) => set({ chEnabled: v })} />
                    </Row>
                    <Row label={t('crosshair.mode')}>
                      <SegmentedSmall
                        value={config.chMode}
                        onChange={(v) => set({ chMode: v })}
                        options={[
                          { value: 'aiming', label: t('crosshair.mode_aiming') },
                          { value: 'always', label: t('crosshair.mode_always') },
                        ]}
                      />
                    </Row>
                  </Card>
                  <Segmented
                    value={config.chStyle}
                    onChange={(v) => set({ chStyle: v })}
                    options={[
                      { value: 'cross', label: t('crosshair.style_cross') },
                      { value: 'dot', label: t('crosshair.style_dot') },
                      { value: 'circle', label: t('crosshair.style_circle') },
                      { value: 'tshape', label: t('crosshair.style_tshape') },
                    ]}
                  />
                  <Card>
                    {(config.chStyle === 'cross' || config.chStyle === 'tshape') && (
                      <>
                        <Row label={t('crosshair.length')}>
                          <Slider value={config.chLength} min={1} max={30} step={1} onChange={(v) => set({ chLength: v })} onDragStart={startPeek} format={(v) => `${v}px`} />
                        </Row>
                        <Row label={t('crosshair.gap')}>
                          <Slider value={config.chGap} min={0} max={30} step={1} onChange={(v) => set({ chGap: v })} onDragStart={startPeek} format={(v) => `${v}px`} />
                        </Row>
                      </>
                    )}
                    <Row label={t('crosshair.thickness')}>
                      <Slider value={config.chThickness} min={1} max={10} step={1} onChange={(v) => set({ chThickness: v })} onDragStart={startPeek} format={(v) => `${v}px`} />
                    </Row>
                    <Row label={t('crosshair.dot')}>
                      <Toggle checked={config.chDot || config.chStyle === 'dot'} onChange={(v) => set({ chDot: v })} />
                    </Row>
                    {(config.chDot || config.chStyle === 'dot') && (
                      <Row label={t('crosshair.dot_size')}>
                        <Slider value={config.chDotSize} min={1} max={10} step={1} onChange={(v) => set({ chDotSize: v })} onDragStart={startPeek} format={(v) => `${v}px`} />
                      </Row>
                    )}
                    <Row label={t('crosshair.circle')}>
                      <Toggle checked={config.chCircle || config.chStyle === 'circle'} onChange={(v) => set({ chCircle: v })} />
                    </Row>
                    {(config.chCircle || config.chStyle === 'circle') && (
                      <Row label={t('crosshair.circle_size')}>
                        <Slider value={config.chCircleSize} min={6} max={80} step={1} onChange={(v) => set({ chCircleSize: v })} onDragStart={startPeek} format={(v) => `${v}px`} />
                      </Row>
                    )}
                  </Card>
                  <Card>
                    <Row label={t('crosshair.color')}>
                      <ColorField value={config.chColor} onChange={(v) => set({ chColor: v })} />
                    </Row>
                    <Row label={t('crosshair.opacity')}>
                      <Slider value={config.chOpacity} min={0.1} max={1} step={0.02} onChange={(v) => set({ chOpacity: v })} onDragStart={startPeek} format={(v) => `${Math.round(v * 100)}%`} />
                    </Row>
                    <Row label={t('crosshair.outline')} hint={t('crosshair.outline_hint')}>
                      <Toggle checked={config.chOutline} onChange={(v) => set({ chOutline: v })} />
                    </Row>
                  </Card>
                </>
              )}

              {shownTab === 'colors' && (
                <>
                  <Card>
                    <Row label={t('colors.accent')} hint={t('colors.accent_hint')}>
                      <ColorField value={config.accent} onChange={(v) => set({ accent: v })} />
                    </Row>
                    <Row label={t('colors.accent2')}>
                      <ColorField value={config.accent2} onChange={(v) => set({ accent2: v })} />
                    </Row>
                  </Card>
                  <Card>
                    <Row label={t('colors.icon_color')}>
                      <ColorField value={config.iconColor} onChange={(v) => set({ iconColor: v })} />
                    </Row>
                    <Row label={t('colors.global')} hint={t('colors.global_hint')}>
                      <Toggle checked={config.useGlobalIconColor} onChange={(v) => set({ useGlobalIconColor: v })} />
                    </Row>
                  </Card>
                  {!config.useGlobalIconColor && (
                    <>
                      <p className="px-1 text-[12px] leading-relaxed text-[#909296]">{t('colors.per_status')}</p>
                      <Card>
                        {COLOR_ROWS.map((row) => (
                          <Row key={row.key} label={t(`status.${row.label}`)}>
                            <ColorField value={config[row.key]} onChange={(v) => set({ [row.key]: v })} />
                          </Row>
                        ))}
                      </Card>
                    </>
                  )}
                </>
              )}

              {shownTab === 'postal' && (
                <>
                  <Card>
                    <Row label={t('postal.show')} hint={t('postal.show_hint')}>
                      <Toggle checked={config.showPostal} onChange={(v) => set({ showPostal: v })} />
                    </Row>
                    <Row label={t('postal.mark')} hint={t('postal.mark_hint')}>
                      <OutlineButton small onClick={onMarkPostal}>
                        <Icon name="pin" className="w-3.5 h-3.5" strokeWidth={1.75} />
                        {t('postal.mark_btn')}
                      </OutlineButton>
                    </Row>
                    <Row label={t('postal.clear')} hint={t('postal.clear_hint')}>
                      <OutlineButton small onClick={onClearPostal}>
                        <Icon name="close" className="w-3.5 h-3.5" strokeWidth={1.75} />
                        {t('postal.clear_btn')}
                      </OutlineButton>
                    </Row>
                    {postalState ? (
                      <div className="py-2.5 text-right text-[12px] text-[#909296] font-medium">{postalState}</div>
                    ) : null}
                  </Card>
                  <p className="px-1 text-[12px] leading-relaxed text-[#909296]">{t('postal.cmd_hint')}</p>
                </>
              )}

              {shownTab === 'position' && (
                <>
                  <p className="px-1 text-[12px] leading-relaxed text-[#909296]">{t('position.desc')}</p>
                  <Card>
                    <Row label={t('position.status_h')}>
                      <Slider value={config.statusX} min={1} max={99} step={0.5} onChange={(v) => set({ statusX: v })} onDragStart={startPeek} format={(v) => `${Math.round(v)}%`} />
                    </Row>
                    <Row label={t('position.status_v')}>
                      <Slider value={config.statusY} min={1} max={99} step={0.5} onChange={(v) => set({ statusY: v })} onDragStart={startPeek} format={(v) => `${Math.round(v)}%`} />
                    </Row>
                    <Row label={t('position.vehicle_h')}>
                      <Slider value={config.vehicleX} min={1} max={99} step={0.5} onChange={(v) => set({ vehicleX: v })} onDragStart={startPeek} format={(v) => `${Math.round(v)}%`} />
                    </Row>
                    <Row label={t('position.vehicle_v')}>
                      <Slider value={config.vehicleY} min={1} max={99} step={0.5} onChange={(v) => set({ vehicleY: v })} onDragStart={startPeek} format={(v) => `${Math.round(v)}%`} />
                    </Row>
                    <Row label={t('position.location_h')}>
                      <Slider value={config.locationX} min={1} max={99} step={0.5} onChange={(v) => set({ locationX: v })} onDragStart={startPeek} format={(v) => `${Math.round(v)}%`} />
                    </Row>
                    <Row label={t('position.location_v')}>
                      <Slider value={config.locationY} min={1} max={99} step={0.5} onChange={(v) => set({ locationY: v })} onDragStart={startPeek} format={(v) => `${Math.round(v)}%`} />
                    </Row>
                  </Card>
                  <Card>
                    <Row label={t('position.move')} hint={t('position.move_hint')}>
                      <OutlineButton small onClick={onEnterDrag}>
                        <Icon name="move" className="w-3.5 h-3.5" strokeWidth={1.75} />
                        {t('position.drag_mode')}
                      </OutlineButton>
                    </Row>
                  </Card>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-[#2c2e33]">
              <OutlineButton onClick={onReset}>
                <Icon name="reset" className="w-4 h-4" strokeWidth={1.75} />
                {t('footer.reset')}
              </OutlineButton>
              <PrimaryButton onClick={onSave}>{t('footer.save')}</PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
