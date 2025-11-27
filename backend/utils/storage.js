const fs = require('fs')
const fsp = fs.promises
const path = require('path')

// Resolve data directory at repo root relative to this file (backend/utils -> ../.. -> data)
const DATA_DIR = path.resolve(__dirname, '../..', 'data')
const FALLBACK_FILE = path.join(DATA_DIR, 'fallback.json')

async function ensureDir() {
  await fsp.mkdir(DATA_DIR, { recursive: true })
}

async function readJsonSafe(file) {
  try {
    const raw = await fsp.readFile(file, 'utf8')
    return JSON.parse(raw)
  } catch (e) {
    return []
  }
}

async function saveFallback(record) {
  await ensureDir()
  const list = await readJsonSafe(FALLBACK_FILE)
  list.push({ ...record, savedAt: new Date().toISOString() })
  await fsp.writeFile(FALLBACK_FILE, JSON.stringify(list, null, 2), 'utf8')
  return true
}

module.exports = {
  saveFallback,
  readJsonSafe,
  FALLBACK_FILE,
  DATA_DIR
}
