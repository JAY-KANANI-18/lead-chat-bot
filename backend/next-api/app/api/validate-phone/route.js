import validation from '../../../../utils/validation.js'

export async function POST(req) {
  try {
    const body = await req.json()
    const { phone } = body || {}
    const { validatePhone } = validation
    const valid = !!phone && validatePhone(String(phone))
    return Response.json({ valid })
  } catch (e) {
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
