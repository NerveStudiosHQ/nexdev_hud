Postal = {}

-- Loaded once at start; the nearest-postal scan is a single flat-array pass in
-- the slow loop (1s) — cheap even with a full 7k-entry postal file.
local postals = {}
local nearestCode, nearestIndex = nil, nil

local routeBlip = nil
local routeTarget = nil -- vector3 (z unused) of the active postal route

local function loadPostals()
    local raw = LoadResourceFile(GetCurrentResourceName(), Config.PostalFile)
    if not raw then
        Bridge.Debug('postal file missing:', Config.PostalFile)
        return
    end
    local ok, data = pcall(json.decode, raw)
    if not ok or type(data) ~= 'table' then
        Bridge.Debug('postal file failed to parse')
        return
    end
    for _, entry in ipairs(data) do
        local code = entry.code or entry.postal
        local x, y = tonumber(entry.x), tonumber(entry.y)
        if code ~= nil and x and y then
            postals[#postals + 1] = { code = tostring(code), x = x, y = y }
        end
    end
    Bridge.Debug(('loaded %d postals'):format(#postals))
end
loadPostals()

function Postal.Count()
    return #postals
end

--- Recomputes the nearest postal for the given coords. Called from the slow
--- loop only. Returns the code (or nil when no postal data is present).
function Postal.UpdateNearest(coords)
    local count = #postals
    if count == 0 then return nil end
    local bestDist, bestIdx = math.huge, nil
    for i = 1, count do
        local p = postals[i]
        local dx, dy = coords.x - p.x, coords.y - p.y
        local dist = dx * dx + dy * dy
        if dist < bestDist then
            bestDist, bestIdx = dist, i
        end
    end
    nearestIndex = bestIdx
    nearestCode = bestIdx and postals[bestIdx].code or nil
    return nearestCode
end

function Postal.Nearest()
    return nearestCode
end

local function clearRoute(silent)
    if routeBlip and DoesBlipExist(routeBlip) then
        RemoveBlip(routeBlip)
    end
    routeBlip, routeTarget = nil, nil
    if not silent then
        Bridge.Notify('Postal route cleared', 'error')
    end
end

--- Sets a route blip to a postal code. Returns true on success.
function Postal.SetRoute(code)
    if type(code) ~= 'string' or #code == 0 or #code > 16 then return false end
    local target = nil
    local needle = code:upper()
    for i = 1, #postals do
        if postals[i].code:upper() == needle then
            target = postals[i]
            break
        end
    end
    if not target then return false end

    clearRoute(true)
    routeBlip = AddBlipForCoord(target.x, target.y, 0.0)
    SetBlipSprite(routeBlip, 162)
    SetBlipColour(routeBlip, 27)
    SetBlipRoute(routeBlip, true)
    SetBlipRouteColour(routeBlip, 27)
    BeginTextCommandSetBlipName('STRING')
    AddTextComponentSubstringPlayerName(('Postal %s'):format(target.code))
    EndTextCommandSetBlipName(routeBlip)
    routeTarget = vector3(target.x, target.y, 0.0)
    Bridge.Notify(('Route set to postal %s'):format(target.code), 'success')
    return true
end

--- Routes to the nearest postal (menu button). Returns the code or nil.
function Postal.RouteNearest()
    if not nearestIndex then
        Postal.UpdateNearest(GetEntityCoords(PlayerPedId()))
    end
    if not nearestIndex then return nil end
    local p = postals[nearestIndex]
    if Postal.SetRoute(p.code) then return p.code end
    return nil
end

function Postal.ClearRoute()
    if routeBlip then clearRoute(false) end
end

--- Called from the slow loop: auto-clear the route once the player arrives.
function Postal.CheckArrival(coords)
    if not routeTarget then return end
    local dx, dy = coords.x - routeTarget.x, coords.y - routeTarget.y
    if (dx * dx + dy * dy) < (Config.PostalArriveDistance * Config.PostalArriveDistance) then
        clearRoute(true)
        Bridge.Notify('You have arrived at your postal', 'success')
    end
end

RegisterCommand(Config.PostalCommand, function(_, args)
    local code = args[1]
    if not code then
        Postal.ClearRoute()
        return
    end
    if not Postal.SetRoute(tostring(code)) then
        Bridge.Notify(('Unknown postal: %s'):format(tostring(code):sub(1, 16)), 'error')
    end
end, false)
