export async function POST(req) {
  try {
    const { payload } = await req.json()
    if (!process.env.WEBHOOK_URL) throw new Error('WEBHOOK_URL not configured')
    const res = await fetch(process.env.WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload || {})
    })
    if (!res.ok) throw new Error(`Webhook failed: ${res.status}`)
    return Response.json({ ok: true })
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 })
  }
}
