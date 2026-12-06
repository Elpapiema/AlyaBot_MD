// ---------------[ APIs (internas) ]---------------

global.masha = 'https://sm.alycore.xyz'
global.alya = 'https://salya.alycore.xyz'
global.masachika = 'https://sm2.alycore.xyz'

global.PublicKey = 'alya_nG3X9ffcq2EW2TUTlmvXNUpF2d1umklLNqu-0EWScDw'

//------------[ Versión | Nombre  ]------------

// Cambia por el nombre de tu bot

global.wm = 'AlyaBot' 
global.botname = 'AlyaBot'
global.vs = '3.1.0 Stable'
global.dev = 'Emma (Violets Version)'
global.copy = '©' // No modificar

//------------------------[ Stickers ]-----------------------------

global.packname = 'AlyaBot'
global.author = 'Emma (Violets Version) | Alycore Projects'


//------------[ Owners ]------------
// Acepta LID y/o numero
global.owner = [
  ...(process.env.BOT_OWNER ? process.env.BOT_OWNER.split(',').map((v) => v.trim()).filter(Boolean) : [])
, '128514011471987@lid','5212444357601@s.whatsapp.net']

// Alias compatible: los sockets agregan sus JID/numero a la misma lista.
global.owners = global.owner

//------------[ Maintenance ]------------
// true = activo | false = desactivado (solo para limpieza de sesiones)
global.maintenanceMode = false

// Expiracion de tokens web para .code (10 min)
global.codeTokenTTLms = 10 * 60 * 1000

// Permitir comandos enviados por el propio bot
// true = permite | false = ignora mensajes fromMe
global.allowBotCommands = true
