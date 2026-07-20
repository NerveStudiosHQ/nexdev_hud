fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'nexdev_hud'
author 'nex.dev'
description 'Customizable HUD with crosshair builder, postal navigation and vehicle-aware layouts'
version '1.0.0'

ui_page 'web/build/index.html'

shared_scripts {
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
