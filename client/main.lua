-- Core HUD loops. Tick budget:
--   status  loop: Config.StatusInterval (250ms) — always on, change-detected
--   vehicle loop: Config.VehicleInterval (150ms) — ONLY while sat in a vehicle
--   slow    loop: Config.SlowInterval (1000ms)  — street/postal/clock
--   reticle loop: per-frame, ONLY while armed with the custom crosshair on
--                 (HideHudComponentThisFrame has no non-frame alternative)
-- Every NUI push is diffed first, so an idle player generates zero messages.

Hud = {
    settings = nil,   -- sanitized settings, set by nui.lua when server responds
    visible = true,
}

local lastStatus = {}
local lastLocation = {}
local lastVehicle = { inVehicle = false }
local aiming = false

local function changed(prev, curr)
    for k, v in pairs(curr) do
        if prev[k] ~= v then return true end
    end
    for k in pairs(prev) do
        if curr[k] == nil then return true end
    end
    return false
end

local function pushIfChanged(action, prev, curr)
    if not changed(prev, curr) then return prev end
    SendNUIMessage({ action = action, data = curr })
    return curr
end

local function crosshairActive()
    local s = Hud.settings
    return s and s.chEnabled == true
end

-- ── Reticle suppression + aim detection ─────────────────────────────────────
-- Spawned only while the player is armed AND the custom crosshair is enabled;
-- exits as soon as either stops being true.
local reticleThread = false
local function ensureReticleThread()
    if reticleThread then return end
    reticleThread = true
    CreateThread(function()
        -- flag 4 = firearms only; a melee crosshair would just be noise
        while crosshairActive() and IsPedArmed(PlayerPedId(), 4) do
            HideHudComponentThisFrame(14) -- default reticle

            local nowAiming = IsPlayerFreeAiming(PlayerId())
            if nowAiming ~= aiming then
                aiming = nowAiming
                SendNUIMessage({ action = 'hud:aiming', data = aiming })
            end
            Wait(0)
        end
        if aiming then
            aiming = false
            SendNUIMessage({ action = 'hud:aiming', data = false })
        end
        reticleThread = false
    end)
end

-- ── Status loop ──────────────────────────────────────────────────────────────
CreateThread(function()
    while true do
        local ped = PlayerPedId()
        local playerId = PlayerId()

        -- Pause menu hides the whole HUD (change-detected like everything else).
        local vis = not IsPauseMenuActive()
        if vis ~= Hud.visible then
            Hud.visible = vis
            SendNUIMessage({ action = 'hud:visible', data = vis })
        end

        local health = GetEntityHealth(ped) - 100
        if health < 0 then health = 0 end
        local maxHealth = GetEntityMaxHealth(ped) - 100
        if maxHealth <= 0 then maxHealth = 100 end

        local underwater = GetPlayerUnderwaterTimeRemaining(playerId)
        local oxygen = 100
        if IsPedSwimmingUnderWater(ped) then
            oxygen = math.floor(math.max(0.0, math.min(10.0, underwater)) * 10.0)
        end

        local stamina = math.floor(100 - GetPlayerSprintStaminaRemaining(playerId))
        if stamina < 0 then stamina = 0 elseif stamina > 100 then stamina = 100 end

        -- MumbleIsPlayerTalking is the only native that reliably reflects the
        -- LOCAL player's mic on mumble voice (pma-voice). It returns 1/0 in
        -- Lua, not a boolean; NetworkIsPlayerTalking stays as the fallback for
        -- non-mumble setups.
        local mumbleTalking = MumbleIsPlayerTalking(playerId)
        local talking = mumbleTalking == 1 or mumbleTalking == true
            or NetworkIsPlayerTalking(playerId)

        local status = {
            health = math.floor((health / maxHealth) * 100 + 0.5),
            armor = GetPedArmour(ped),
            hunger = math.floor(Bridge.Needs.hunger),
            thirst = math.floor(Bridge.Needs.thirst),
            stress = math.floor(Bridge.Needs.stress),
            oxygen = oxygen,
            underwater = IsPedSwimmingUnderWater(ped),
            stamina = stamina,
            talking = talking,
            voiceMode = Bridge.GetVoiceMode(),
        }
        lastStatus = pushIfChanged('hud:status', lastStatus, status)

        if crosshairActive() and IsPedArmed(ped, 4) then
            ensureReticleThread()
        end

        Wait(Config.StatusInterval)
    end
end)

-- ── Vehicle loop (only while in a vehicle) ──────────────────────────────────
local vehicleThread = false

local CLASS_BOAT, CLASS_HELI, CLASS_PLANE = 14, 15, 16

local function vehicleKind(class)
    if class == CLASS_BOAT then return 'boat' end
    if class == CLASS_HELI then return 'heli' end
    if class == CLASS_PLANE then return 'plane' end
    return 'car'
end

local function seaDepthUnder(veh)
    local pos = GetEntityCoords(veh)
    local ok, ground = GetGroundZFor_3dCoord(pos.x, pos.y, pos.z, true)
    if not ok then return 0.0 end
    local depth = pos.z - ground
    if depth < 0.0 then depth = 0.0 end
    return depth
end

local function startVehicleThread()
    if vehicleThread then return end
    vehicleThread = true
    -- Block the automatic shuffle from passenger to driver seat: switching
    -- seats is only possible through the vehicle control panel.
    SetPedConfigFlag(PlayerPedId(), 184, true)
    CreateThread(function()
        while true do
            local ped = PlayerPedId()
            local veh = GetVehiclePedIsIn(ped, false)
            if veh == 0 then break end

            local kind = vehicleKind(GetVehicleClass(veh))
            local data = {
                inVehicle = true,
                kind = kind,
                -- raw m/s: the NUI converts to the player's chosen unit
                speed = math.floor(GetEntitySpeed(veh) * 100) / 100,
                rpm = math.floor(GetVehicleCurrentRpm(veh) * 100) / 100,
                gear = GetVehicleCurrentGear(veh),
                fuel = math.floor(GetVehicleFuelLevel(veh) + 0.5),
                engine = math.floor(math.max(0, GetVehicleEngineHealth(veh)) / 10),
                seatbelt = Bridge.Seatbelt,
                heading = math.floor(GetEntityHeading(veh) + 0.5) % 360,
            }

            if kind == 'boat' then
                data.anchored = IsBoatAnchoredAndFrozen(veh)
                data.depth = math.floor(seaDepthUnder(veh) * 10) / 10
            elseif kind == 'heli' or kind == 'plane' then
                local pos = GetEntityCoords(veh)
                data.altitude = math.floor(pos.z + 0.5)               -- above sea level
                data.altitudeAgl = math.floor(GetEntityHeightAboveGround(veh) + 0.5)
                if kind == 'heli' then
                    local rotor = GetHeliMainRotorHealth(veh)
                    data.rotor = math.floor(math.max(0, math.min(1000, rotor)) / 10)
                else
                    data.gearState = GetLandingGearState(veh)
                end
            end

            lastVehicle = pushIfChanged('hud:vehicle', lastVehicle, data)
            Wait(Config.VehicleInterval)
        end
        vehicleThread = false
        lastVehicle = { inVehicle = false }
        SendNUIMessage({ action = 'hud:vehicle', data = lastVehicle })
    end)
end

-- baseevents fires reliably on seat entry; the slow loop below is the fallback
-- so the HUD still works when baseevents is not running.
AddEventHandler('baseevents:enteredVehicle', function()
    startVehicleThread()
end)

-- ── Minimap anchor ───────────────────────────────────────────────────────────
-- Screen-fraction rect of the radar, derived from resolution + safezone (the
-- standard formula). Recomputed in the slow loop; only pushed when it changes
-- (resolution or safezone edits), so in practice it is sent once.
local lastMinimap = {}

local function minimapAnchor()
    local sz = GetSafeZoneSize()
    local aspect = GetAspectRatio(false)
    local resX, resY = GetActiveScreenResolution()
    local offset = (1.0 / 20.0) * ((math.abs(sz - 1.0)) * 10)
    local w = (resX / (4 * aspect)) / resX
    local h = (resY / 5.674) / resY
    local round = function(n) return math.floor(n * 10000 + 0.5) / 10000 end
    return {
        x = round(offset),
        y = round(1.0 - offset - h),
        w = round(w),
        h = round(h),
    }
end

-- ── Slow loop ────────────────────────────────────────────────────────────────
CreateThread(function()
    while true do
        local ped = PlayerPedId()
        local coords = GetEntityCoords(ped)

        if not vehicleThread and GetVehiclePedIsIn(ped, false) ~= 0 then
            startVehicleThread()
        end

        local streetHash = GetStreetNameAtCoord(coords.x, coords.y, coords.z)
        local zone = GetLabelText(GetNameOfZone(coords.x, coords.y, coords.z))

        Postal.CheckArrival(coords)
        -- Nearest postal is still tracked for routing (/postal, menu button)
        -- even though it is no longer displayed on the HUD.
        Postal.UpdateNearest(coords)

        local location = {
            street = GetStreetNameFromHashKey(streetHash),
            zone = zone ~= 'NULL' and zone or '',
            heading = math.floor(GetEntityHeading(ped) + 0.5) % 360,
        }
        lastLocation = pushIfChanged('hud:location', lastLocation, location)
        lastMinimap = pushIfChanged('hud:minimap', lastMinimap, minimapAnchor())

        Wait(Config.SlowInterval)
    end
end)
