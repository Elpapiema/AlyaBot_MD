import fetch from 'node-fetch'

export default {
  name: 'facebook',
  command: ['fb', 'facebook'],
  groupOnly: false,
  adminOnly: false,
  ownerOnly: false,

  async run({ sock, msg, remoteJid, args, command }) {

    const url = args?.[0]

    if (!url) {
      return sock.sendMessage(remoteJid, {
        text: `*Uso correcto:* .${command} <enlace de Facebook>`
      }, { quoted: msg })
    }

    try {
      const servers = [
        { name: 'Servidor Masha', baseUrl: global.masha },
        { name: 'Servidor Alya', baseUrl: global.alya },
        { name: 'Servidor Masachika', baseUrl: global.masachika }
      ].sort(() => Math.random() - 0.5)

      let lastError = null

      for (const server of servers) {
        try {
          const endpoint = `${server.baseUrl}/Facebook_videodl?url=${encodeURIComponent(url)}&key=${encodeURIComponent(global.PublicKey)}`
          const res = await fetch(endpoint)
          if (!res.ok) throw new Error(`Respuesta inválida (${res.status})`)

          const json = await res.json()
          if (!json?.download_url) throw new Error('La API no devolvió un enlace de descarga.')

          await sock.sendMessage(remoteJid, {
            video: { url: json.download_url },
            mimetype: 'video/mp4',
            caption: `✅ *Aquí tienes tu video de Facebook*\n📡 Procesado por: *${server.name}*`
          }, { quoted: msg })
          return
        } catch (error) {
          lastError = error
          console.error(`❌ ${server.name} falló:`, error.message || error)
        }
      }

      throw new Error(lastError?.message || 'No se pudo obtener el video desde ningún servidor.')

    } catch (e) {
      await sock.sendMessage(remoteJid, {
        text: `❌ ${e.message || e}`
      }, { quoted: msg })
    }

  }
}
