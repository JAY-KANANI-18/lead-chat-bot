export async function sendToZapier(payload) {
  const url = process.env.WEBHOOK_URL
  if (!url) throw new Error('WEBHOOK_URL not configured')
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!res.ok) throw new Error(`Webhook failed: ${res.status}`)
  return true
}
