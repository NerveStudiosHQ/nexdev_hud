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

local function openMenu()
    if menuOpen then return end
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

RegisterCommand(Config.MenuCommand, openMenu, false)
RegisterKeyMapping(Config.MenuCommand, 'Open HUD settings', 'keyboard', Config.MenuKey)

-- Safety: if the resource restarts while the menu is open, release focus.
AddEventHandler('onResourceStop', function(res)
    if res == GetCurrentResourceName() then
        SetNuiFocus(false, false)
    end
end)
