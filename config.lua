Config = {}

-- 'auto' detects qbx_core / qb-core / es_extended; 'none' runs standalone
-- (hunger/thirst/stress bars hide themselves when no framework is found).
Config.Framework = 'auto'

Config.Debug = false

-- Chat commands / keybind.
Config.MenuCommand = 'hud'          -- /hud opens the settings panel
Config.MenuKey = 'F7'               -- default key mapping (players can rebind)
Config.PostalCommand = 'postal'     -- /postal [code] routes to a postal, no arg clears
Config.VehicleControlCommand = 'vehcontrol' -- opens the vehicle control panel
Config.VehicleControlKey = 'K'      -- default key mapping (players can rebind)

-- Postal data file (resource-relative). Drop in the full postals.json from any
-- nearest-postal style resource — both {code|postal, x, y} key styles work.
Config.PostalFile = 'data/postals.json'

-- The postal route blip auto-clears when the player gets this close (meters).
Config.PostalArriveDistance = 100.0

-- Tick budget (ms). Raise these if you want an even lighter client.
Config.StatusInterval = 250         -- health/armor/oxygen/stamina/voice + change detection
Config.VehicleInterval = 150        -- only runs while sat in a vehicle
Config.SlowInterval = 1000          -- street / postal / compass / clock

-- Per-player settings defaults. Every field is validated AND clamped again on
-- the server before it is persisted — the client copy is never trusted.
-- Mirrors DEFAULT_SETTINGS in web/src/config.js.
Config.DefaultSettings = {
    enabled = true,
    scale = 1.0,
    hudOpacity = 0.95,
    rounded = 14,

    -- clusters, % of screen (center anchored). The location bar docks itself
    -- above the minimap, so it has no free position.
    statusX = 18.0,  statusY = 93.0,
    vehicleX = 86.0, vehicleY = 88.0,

    -- status rings
    showHealth = true, showArmor = true, showHunger = true, showThirst = true,
    showStress = true, showOxygen = true, showStamina = true, showVoice = true,

    -- location cluster (docked above the minimap)
    showLocation = true, showCompass = true, showStreet = true,
    minimapBorder = true,

    -- vehicle cluster
    showVehicle = true, showFuel = true, showEngine = true, showSeatbelt = true,
    speedUnit = 'mph',       -- mph | kmh
    boatSpeedUnit = 'knots', -- knots | mph | kmh
    altitudeUnit = 'ft',     -- ft | m

    -- colors
    useGlobalIconColor = false,
    iconColor = '#ffffff',
    colorHealth = '#f43f5e', colorArmor = '#38bdf8', colorHunger = '#f59e0b',
    colorThirst = '#22d3ee', colorStress = '#a78bfa', colorOxygen = '#60a5fa',
    colorStamina = '#34d399', colorVoice = '#e2e8f0',
    colorVoiceActive = '#22c55e', -- mic ring/icon while transmitting

    -- crosshair
    chEnabled = false,
    chMode = 'aiming',       -- aiming | always
    chStyle = 'cross',       -- cross | dot | circle | tshape
    chLength = 7,
    chThickness = 2,
    chGap = 4,
    chDot = false,
    chDotSize = 2,
    chCircle = false,
    chCircleSize = 22,
    chOutline = true,
    chColor = '#ffffff',
    chOpacity = 1.0,
}
