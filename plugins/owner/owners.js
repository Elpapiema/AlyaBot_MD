function flattenOwners(value) {
  const result = []
  const pending = Array.isArray(value) ? [...value] : [value]

  while (pending.length) {
    const current = pending.pop()
    if (Array.isArray(current)) {
      pending.push(...current)
      continue
    }
    if (current !== null && current !== undefined && String(current).trim()) {
      result.push(String(current).trim())
    }
  }

  return result
}

function uniqueOwners(values) {
  return Array.from(new Set(values.map((value) => value.toLowerCase())))
}

export default {
  name: 'owners',
  command: ['owners', 'ownerlist', 'listowners'],
  tags: ['owner'],
  ownerOnly: false,

  async run({ sock, msg, remoteJid, sender, isOwner }) {
    const configuredOwners = [
      ...flattenOwners(global.owner)
    ]

    const owners = uniqueOwners(configuredOwners)
    const lines = [
      '*Owners del bot*',
      '',
      `Reconocido como owner: ${isOwner ? 'si' : 'no'}`,
      `Tu identidad: ${sender || 'desconocida'}`,
      `Owner asociado al socket: ${sock.__ownerNumber || 'no aplica'}`,
      '',
      owners.length
        ? owners.map((owner, index) => `${index + 1}. ${owner}`).join('\n')
        : 'No hay owners configurados.'
    ]

    await sock.sendMessage(remoteJid, {
      text: lines.join('\n')
    }, { quoted: msg })
  }
}
