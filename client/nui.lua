-- NUI wiring: settings menu, callbacks, server sync.
-- The client NEVER persists settings itself — it sends the edited table to the
-- server, which validates/clamps every field and echoes the sanitized copy
-- back via nexdev_hud:client:applySettings. Whatever the server echoes is what
-- gets rendered, so a tampered client can only mis-style its own screen until
-- the next sync — nothing it sends is trusted or stored raw.

local menuOpen = false

local function applySettings(settings)
    Hud.settings = settings
    SendNUIMessage({ action = 'hud:settings', data = settings })
end

RegisterNetEvent('nexdev_hud:client:applySettings', function(settings)
    if type(settings) ~= 'table' then return end
    applySettings(settings)
end)

-- Initial sync once the NUI page is ready (it asks us, we ask the server).
RegisterNUICallback('nexdev_hud:ready', function(_, cb)
    TriggerServerEvent('nexdev_hud:server:requestSettings')
    cb({ postals = Postal.Count() })
end)

-- ── Vehicle control panel ────────────────────────────────────────────────────
-- Everything here operates on the vehicle the player is CURRENTLY sitting in
-- via local natives only — indices from the NUI are re-validated before use.

local vehPanelOpen = false

local function getVehState()
    local ped = PlayerPedId()
    local veh = GetVehiclePedIsIn(ped, false)
    if veh == 0 then return nil end

    local doors = {}
    for i = 0, 5 do
        doors[i + 1] = GetVehicleDoorAngleRatio(veh, i) > 0.05
    end

    local seatCount = GetVehicleModelNumberOfSeats(GetEntityModel(veh))
    local seats = {}
    for s = -1, seatCount - 2 do
        local occupant = GetPedInVehicleSeat(veh, s)
        seats[#seats + 1] = {
            index = s,
            occupied = occupant ~= 0,
            mine = occupant == ped,
        }
    end

    local running = GetIsVehicleEngineRunning(veh)
    return {
        engine = running == true or running == 1,
        doors = doors,
        seats = seats,
    }
end

local function closeVehPanel(fromNui)
    if not vehPanelOpen then return end
    vehPanelOpen = false
    SetNuiFocus(false, false)
    if not fromNui then
        SendNUIMessage({ action = 'hud:closeVehControl' })
    end
end

local function openVehPanel()
    if vehPanelOpen or menuOpen then return end
    local state = getVehState()
    if not state then
        Bridge.Notify('You are not in a vehicle', 'error')
        return
    end
    vehPanelOpen = true
    SetNuiFocus(true, true)
    SendNUIMessage({ action = 'hud:openVehControl', data = state })
    -- Refresh occupancy/doors while the panel is open; exits with the panel.
    CreateThread(function()
        while vehPanelOpen do
            Wait(500)
            if not vehPanelOpen then break end
            local s = getVehState()
            if not s then
                closeVehPanel(false) -- left the vehicle
                break
            end
            SendNUIMessage({ action = 'hud:vehControlState', data = s })
        end
    end)
end

RegisterNUICallback('nexdev_hud:closeVehControl', function(_, cb)
    closeVehPanel(true)
    cb({})
end)

RegisterNUICallback('nexdev_hud:vehAction', function(data, cb)
    local ped = PlayerPedId()
    local veh = GetVehiclePedIsIn(ped, false)
    if not vehPanelOpen or veh == 0 or type(data) ~= 'table' then
        cb({})
        return
    end

    local action = data.action
    if action == 'engine' then
        -- Driver only.
        if GetPedInVehicleSeat(veh, -1) == ped then
            local running = GetIsVehicleEngineRunning(veh)
            running = running == true or running == 1
            SetVehicleEngineOn(veh, not running, false, true)
        end
    elseif action == 'door' then
        local i = math.floor(tonumber(data.index) or -1)
        if i >= 0 and i <= 5 then
            if GetVehicleDoorAngleRatio(veh, i) > 0.05 then
                SetVehicleDoorShut(veh, i, false)
            else
                SetVehicleDoorOpen(veh, i, false, false)
            end
        end
    elseif action == 'window' then
        local i = math.floor(tonumber(data.index) or -1)
        if i >= 0 and i <= 3 then
            if data.down == true then
                RollDownWindow(veh, i)
            else
                RollUpWindow(veh, i)
            end
        end
    elseif action == 'seat' then
        local s = math.floor(tonumber(data.index) or -99)
        local maxSeat = GetVehicleModelNumberOfSeats(GetEntityModel(veh)) - 2
        if s >= -1 and s <= maxSeat and IsVehicleSeatFree(veh, s) then
            SetPedIntoVehicle(ped, veh, s)
        end
    end

    cb({ state = getVehState() })
end)

local function openMenu()
    if menuOpen then return end
    closeVehPanel(false)
    menuOpen = true
    SetNuiFocus(true, true)
    SendNUIMessage({ action = 'hud:openMenu', data = { nearestPostal = Postal.Nearest() } })
end

local function closeMenu()
    if not menuOpen then return end
    menuOpen = false
    SetNuiFocus(false, false)
end

RegisterNUICallback('nexdev_hud:close', function(_, cb)
    closeMenu()
    cb({})
end)

RegisterNUICallback('nexdev_hud:save', function(data, cb)
    closeMenu()
    if type(data) == 'table' and type(data.settings) == 'table' then
        TriggerServerEvent('nexdev_hud:server:saveSettings', data.settings)
    end
    cb({})
end)

RegisterNUICallback('nexdev_hud:markNearestPostal', function(_, cb)
    cb({ code = Postal.RouteNearest() })
end)

RegisterNUICallback('nexdev_hud:clearPostal', function(_, cb)
    Postal.ClearRoute()
    cb({})
end)

-- Chat commands always work; the keybinds are player-rebindable in
-- Settings > Key Bindings > FiveM. When ox_lib is running they register
-- through lib.addKeybind, otherwise plain RegisterKeyMapping.
RegisterCommand(Config.MenuCommand, openMenu, false)
RegisterCommand(Config.VehicleControlCommand, openVehPanel, false)

if lib and lib.addKeybind then
    lib.addKeybind({
        name = Config.MenuCommand .. '_key',
        description = 'Open HUD settings',
        defaultKey = Config.MenuKey,
        onPressed = openMenu,
    })
    lib.addKeybind({
        name = Config.VehicleControlCommand .. '_key',
        description = 'Open vehicle controls',
        defaultKey = Config.VehicleControlKey,
        onPressed = openVehPanel,
    })
else
    RegisterKeyMapping(Config.MenuCommand, 'Open HUD settings', 'keyboard', Config.MenuKey)
    RegisterKeyMapping(Config.VehicleControlCommand, 'Open vehicle controls', 'keyboard', Config.VehicleControlKey)
end

-- Safety: if the resource restarts while the menu is open, release focus.
AddEventHandler('onResourceStop', function(res)
    if res == GetCurrentResourceName() then
        SetNuiFocus(false, false)
    end
end)
