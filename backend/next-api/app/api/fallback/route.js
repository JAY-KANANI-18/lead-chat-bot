import storage from '../../../../utils/storage.js'

export async function POST(req) {
  try {
    const body = await req.json()
    const { saveFallback } = storage
    await saveFallback({ reason: body?.reason || 'manual', payload: body?.payload || body })
    return Response.json({ ok: true })
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 })
  }
}
