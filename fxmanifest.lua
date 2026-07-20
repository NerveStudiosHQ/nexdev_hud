fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'nexdev_hud'
author 'nex.dev'
description 'Customizable HUD with crosshair builder, postal navigation and vehicle-aware layouts'
version '1.0.0'

ui_page 'web/build/index.html'

shared_scripts {
    -- ox_lib is OPTIONAL: used for lib.addKeybind when present. Remove this
    -- line if you don't run ox_lib — keybinds fall back to RegisterKeyMapping.
    '@ox_lib/init.lua',
    'config.lua',
}

client_scripts {
    'client/bridge.lua',
    'client/postal.lua',
    'client/main.lua',
    'client/nui.lua',
}

server_scripts {
    'server/util.lua',
    'server/main.lua',
}

files {
    'web/build/index.html',
    'web/build/assets/*',
    'data/postals.json',
}
