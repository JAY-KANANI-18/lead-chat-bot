import { saveFallback } from '../../utils/storage.js'

export async function saveFallbackRecord(record) {
  return saveFallback(record)
}
