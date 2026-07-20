Bridge = {}

local framework = Config.Framework
if framework == 'auto' then
    if GetResourceState('qbx_core') == 'started' then framework = 'qbx'
    elseif GetResourceState('qb-core') == 'started' then framework = 'qb'
    elseif GetResourceState('es_extended') == 'started' then framework = 'esx'
    else framework = 'none' end
end
Bridge.Framework = framework

function Bridge.Notify(message, ntype)
    if framework == 'esx' then
        exports.es_extended:getSharedObject().ShowNotification(message)
    elseif framework == 'qb' then
        exports['qb-core']:GetCoreObject().Functions.Notify(message, ntype)
    elseif framework == 'qbx' then
        exports.qbx_core:Notify(message, ntype)
    else
        BeginTextCommandThefeedPost('STRING')
        AddTextComponentSubstringPlayerName(message)
        EndTextCommandThefeedPostTicker(false, false)
    end
end

-- ── Needs (hunger / thirst / stress) ─────────────────────────────────────────
-- Event-driven: the framework pushes updates, we cache them — no polling tick.
-- -1 means "unknown / not provided", the UI hides that ring automatically.
Bridge.Needs = { hunger = -1, thirst = -1, stress = -1 }

local function setNeed(key, value)
    value = tonumber(value)
    if not value then return end
    if value < 0 then value = 0 elseif value > 100 then value = 100 end
    Bridge.Needs[key] = value
end

if framework == 'qb' or framework == 'qbx' then
    RegisterNetEvent('hud:client:UpdateNeeds', function(hunger, thirst)
        setNeed('hunger', hunger)
        setNeed('thirst', thirst)
    end)
    RegisterNetEvent('hud:client:UpdateStress', function(stress)
        setNeed('stress', stress)
    end)
elseif framework == 'esx' then
    RegisterNetEvent('esx_status:onTick', function(statuses)
        if type(statuses) ~= 'table' then return end
        for _, status in ipairs(statuses) do
            if status.name == 'hunger' then setNeed('hunger', status.percent)
            elseif status.name == 'thirst' then setNeed('thirst', status.percent)
            elseif status.name == 'stress' then setNeed('stress', status.percent) end
        end
    end)
end

-- Any external script can feed values in (standalone servers):
-- TriggerEvent('nexdev_hud:client:setNeed', 'hunger', 74)
RegisterNetEvent('nexdev_hud:client:setNeed', function(key, value)
    if key == 'hunger' or key == 'thirst' or key == 'stress' then
        setNeed(key, value)
    end
end)

-- ── Seatbelt ─────────────────────────────────────────────────────────────────
Bridge.Seatbelt = false

-- qb-smallresources style toggle event.
RegisterNetEvent('seatbelt:client:ToggleSeatbelt', function()
    Bridge.Seatbelt = not Bridge.Seatbelt
end)
RegisterNetEvent('nexdev_hud:client:setSeatbelt', function(state)
    Bridge.Seatbelt = state == true
end)
exports('setSeatbelt', function(state)
    Bridge.Seatbelt = state == true
end)

-- ── Voice mode (pma-voice proximity index, if present) ───────────────────────
Bridge.HasPmaVoice = GetResourceState('pma-voice') == 'started'

function Bridge.GetVoiceMode()
    if not Bridge.HasPmaVoice then return 0 end
    return tonumber(LocalPlayer.state.proximity and LocalPlayer.state.proximity.index) or 0
end

function Bridge.Debug(...)
    if Config.Debug then
        print('^3[nexdev_hud]^0', ...)
    end
end
