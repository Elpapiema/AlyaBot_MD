import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import crypto from 'node:crypto'
import JSZip from 'jszip'

const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp'
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true })

  for (const item of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, item.name)
    const to = path.join(dest, item.name)

    if (item.isDirectory()) copyDir(from, to)
    else fs.copyFileSync(from, to)
  }
}

function getMime(filePath, mime) {
  if (mime) return mime
  return MIME[path.extname(filePath || '').toLowerCase()] || null
}

function toDataUri(buffer, mime) {
  if (!buffer || !Buffer.isBuffer(buffer)) {
    throw new Error('Buffer invalido.')
  }

  if (!mime) {
    throw new Error('Mime no detectado. Usa PNG, JPG, JPEG o WEBP.')
  }

  return `data:${mime};base64,${buffer.toString('base64')}`
}

function replaceBase64Image(jsonPath, dataUri) {
  const json = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))

  if (!Array.isArray(json.assets)) {
    throw new Error('JSON sin assets.')
  }

  const asset = json.assets.find((entry) => typeof entry?.p === 'string' && entry.p.startsWith('data:image/'))
  if (!asset) {
    throw new Error('No se encontro una imagen base64 dentro del Lottie.')
  }

  asset.p = dataUri
  fs.writeFileSync(jsonPath, JSON.stringify(json))
}

function addFolderToZip(zip, folder, prefix = '') {
  for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
    const fullPath = path.join(folder, item.name)
    const entryName = prefix ? `${prefix}/${item.name}` : item.name

    if (item.isDirectory()) {
      addFolderToZip(zip, fullPath, entryName)
      continue
    }

    zip.file(entryName, fs.readFileSync(fullPath))
  }
}

async function zipToWas(folder, output) {
  fs.mkdirSync(path.dirname(output), { recursive: true })
  if (fs.existsSync(output)) fs.unlinkSync(output)

  const zip = new JSZip()
  addFolderToZip(zip, folder)

  const archive = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  })

  fs.writeFileSync(output, archive)
}

async function buildLottieSticker({
  baseFolder,
  output = path.resolve('./jurubeba.was'),
  imagePath,
  buffer,
  mime,
  jsonRelativePath = 'animation/animation_secondary.json'
}) {
  if (!fs.existsSync(baseFolder)) throw new Error('baseFolder no encontrado.')
  const templateJsonPath = path.join(baseFolder, jsonRelativePath)
  if (!fs.existsSync(templateJsonPath)) {
    throw new Error(`Falta la plantilla Lottie base: ${jsonRelativePath}`)
  }

  if (!buffer && !imagePath) {
    throw new Error('Envia imagePath o buffer.')
  }

  if (!buffer && imagePath) {
    if (!fs.existsSync(imagePath)) throw new Error('Imagen no encontrada.')
    buffer = fs.readFileSync(imagePath)
  }

  mime = getMime(imagePath, mime)
  if (!mime) throw new Error('Formato no soportado. Usa PNG, JPG, JPEG o WEBP.')

  const temp = path.join(os.tmpdir(), `lottie-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`)

  try {
    copyDir(baseFolder, temp)
    replaceBase64Image(path.join(temp, jsonRelativePath), toDataUri(buffer, mime))
    await zipToWas(temp, output)
    return output
  } finally {
    fs.rmSync(temp, { recursive: true, force: true })
  }
}

export {
  buildLottieSticker
}
