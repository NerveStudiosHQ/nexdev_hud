-- Per-player HUD settings: stored server-side (resource KVP keyed by license),
-- validated field-by-field against a strict schema. The client is never
-- trusted: unknown keys are dropped, wrong types fall back to the default and
-- every number is clamped into its allowed range before it is persisted or
-- echoed back.

local function bool(def) return { kind = 'bool', def = def } end
local function num(def, min, max) return { kind = 'num', def = def, min = min, max = max } end
local function color(def) return { kind = 'color', def = def } end
local function enum(def, values)
    local set = {}
    for _, v in ipairs(values) do set[v] = true end
    return { kind = 'enum', def = def, set = set }
end

local D = Config.DefaultSettings

local Schema = {
    enabled = bool(D.enabled),
    scale = num(D.scale, 0.5, 2.0),
    hudOpacity = num(D.hudOpacity, 0.2, 1.0),
    rounded = num(D.rounded, 0, 28),

    statusX = num(D.statusX, 1, 99),   statusY = num(D.statusY, 1, 99),
    vehicleX = num(D.vehicleX, 1, 99), vehicleY = num(D.vehicleY, 1, 99),
    locationX = num(D.locationX, 1, 99), locationY = num(D.locationY, 1, 99),

    showHealth = bool(D.showHealth), showArmor = bool(D.showArmor),
    showHunger = bool(D.showHunger), showThirst = bool(D.showThirst),
    showStress = bool(D.showStress), showOxygen = bool(D.showOxygen),
    showStamina = bool(D.showStamina), showVoice = bool(D.showVoice),

    showLocation = bool(D.showLocation), showCompass = bool(D.showCompass),
    showStreet = bool(D.showStreet), showPostal = bool(D.showPostal),
    showTime = bool(D.showTime),

    showVehicle = bool(D.showVehicle), showFuel = bool(D.showFuel),
    showEngine = bool(D.showEngine), showSeatbelt = bool(D.showSeatbelt),
    speedUnit = enum(D.speedUnit, { 'mph', 'kmh' }),
    boatSpeedUnit = enum(D.boatSpeedUnit, { 'knots', 'mph', 'kmh' }),
    altitudeUnit = enum(D.altitudeUnit, { 'ft', 'm' }),

    accent = color(D.accent),
    accent2 = color(D.accent2),
    useGlobalIconColor = bool(D.useGlobalIconColor),
    iconColor = color(D.iconColor),
    colorHealth = color(D.colorHealth), colorArmor = color(D.colorArmor),
    colorHunger = color(D.colorHunger), colorThirst = color(D.colorThirst),
    colorStress = color(D.colorStress), colorOxygen = color(D.colorOxygen),
    colorStamina = color(D.colorStamina), colorVoice = color(D.colorVoice),

    chEnabled = bool(D.chEnabled),
    chMode = enum(D.chMode, { 'aiming', 'always' }),
    chStyle = enum(D.chStyle, { 'cross', 'dot', 'circle', 'tshape' }),
    chLength = num(D.chLength, 1, 30),
    chThickness = num(D.chThickness, 1, 10),
    chGap = num(D.chGap, 0, 30),
    chDot = bool(D.chDot),
    chDotSize = num(D.chDotSize, 1, 10),
    chCircle = bool(D.chCircle),
    chCircleSize = num(D.chCircleSize, 6, 80),
    chOutline = bool(D.chOutline),
    chColor = color(D.chColor),
    chOpacity = num(D.chOpacity, 0.1, 1.0),
}

--- Builds a fully sanitized settings table. Input may be anything.
local function sanitize(input)
    if type(input) ~= 'table' then input = {} end
    local out = {}
    for key, spec in pairs(Schema) do
        local v = input[key]
        if spec.kind == 'bool' then
            if v == nil then out[key] = spec.def else out[key] = v == true end
        elseif spec.kind == 'num' then
            out[key] = Util.Clamp(v, spec.min, spec.max) or spec.def
        elseif spec.kind == 'color' then
            out[key] = Util.HexColor(v) or spec.def
        elseif spec.kind == 'enum' then
            out[key] = (type(v) == 'string' and spec.set[v]) and v or spec.def
        end
    end
    return out
end

local function storageKey(src)
    local license = GetPlayerIdentifierByType(src, 'license')
        or GetPlayerIdentifierByType(src, 'fivem')
    if not license then return nil end
    return ('nexdev_hud:settings:%s'):format(license)
end

local function loadSettings(src)
    local key = storageKey(src)
    if key then
        local raw = GetResourceKvpString(key)
        if raw then
            local ok, data = pcall(json.decode, raw)
            -- Re-sanitized on load too, so schema changes migrate old saves.
            if ok then return sanitize(data) end
        end
    end
    return sanitize(nil)
end

RegisterNetEvent('nexdev_hud:server:requestSettings', function()
    local src = source
    if not Util.RateLimit(src, 'request', 1000) then return end
    TriggerClientEvent('nexdev_hud:client:applySettings', src, loadSettings(src))
end)

RegisterNetEvent('nexdev_hud:server:saveSettings', function(settings)
    local src = source
    if not Util.RateLimit(src, 'save', 2000) then return end

    -- Payload sanity: reject anything that is not a flat table of a sane size.
    if type(settings) ~= 'table' then return end
    local n = 0
    for _ in pairs(settings) do
        n = n + 1
        if n > 128 then return end
    end

    local clean = sanitize(settings)
    local key = storageKey(src)
    if key then
        SetResourceKvp(key, json.encode(clean))
    end
    -- Echo the sanitized copy back — the client renders ONLY what we confirm.
    TriggerClientEvent('nexdev_hud:client:applySettings', src, clean)
    Util.Debug(('saved HUD settings for %s'):format(GetPlayerName(src) or src))
end)
