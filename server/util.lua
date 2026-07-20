Util = {}

local rateBuckets = {}

--- Simple per-player rate limiter. Returns true when the call is allowed.
---@param src number
---@param key string
---@param cooldownMs number
function Util.RateLimit(src, key, cooldownMs)
    local id = ('%s:%s'):format(src, key)
    local now = GetGameTimer()
    local last = rateBuckets[id]
    if last and (now - last) < cooldownMs then
        return false
    end
    rateBuckets[id] = now
    return true
end

AddEventHandler('playerDropped', function()
    local src = tostring(source)
    for id in pairs(rateBuckets) do
        if id:sub(1, #src + 1) == src .. ':' then
            rateBuckets[id] = nil
        end
    end
end)

function Util.Clamp(value, min, max)
    value = tonumber(value)
    if not value then return nil end
    if value < min then return min end
    if value > max then return max end
    return value
end

--- '#rrggbb' or nil.
function Util.HexColor(value)
    if type(value) ~= 'string' then return nil end
    return value:match('^#%x%x%x%x%x%x$') and value:lower() or nil
end

function Util.Debug(...)
    if Config.Debug then
        print('^3[nexdev_hud]^0', ...)
    end
end
