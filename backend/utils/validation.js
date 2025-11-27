const INSURANCE_TYPES = ['Auto', 'Home', 'Life', 'Business']

function cleanInput(s = '') {
  return String(s || '').trim().replace(/\s+/g, ' ')
}

function normalizeInsuranceType(val) {
  if (!val) return null
  const v = String(val).toLowerCase()
  for (const t of INSURANCE_TYPES) {
    if (v === t.toLowerCase()) return t
  }
  return null
}

function parseInsuranceType(text = '') {
  const v = String(text).toLowerCase()
  if (/(^|\b)(auto|car|vehicle)(\b|$)/.test(v)) return 'Auto'
  if (/(^|\b)(home|house|property)(\b|$)/.test(v)) return 'Home'
  if (/(^|\b)(life)(\b|$)/.test(v)) return 'Life'
  if (/(^|\b)(business|commercial)(\b|$)/.test(v)) return 'Business'
  return null
}

function validateInsuranceType(val) {
  const n = normalizeInsuranceType(val) || parseInsuranceType(val)
  return n
}

function parseYesNo(text = '') {
  const v = String(text).toLowerCase()
  if (/(^|\b)(y|yes|yeah|yep|sure|affirmative)(\b|$)/.test(v)) return 'Yes'
  if (/(^|\b)(n|no|nope|nah|negative)(\b|$)/.test(v)) return 'No'
  return null
}

const PHONE_REGEX = /^\+?[0-9\s\-().]{7,20}$/

function extractPhone(text = '') {
  const m = text.match(/\+?[0-9][0-9\s\-().]{6,}/)
  return m ? m[0] : null
}

function normalizePhone(phone = '') {
  return phone.replace(/[^0-9+]/g, '').replace(/^(\d)/, '+$1')
}

function validatePhone(phone = '') {
  const p = cleanInput(phone)
  if (!PHONE_REGEX.test(p)) return false
  // basic length check after stripping non-digits (except leading +)
  const digits = p.replace(/[^0-9]/g, '')
  return digits.length >= 7 && digits.length <= 15
}

module.exports = {
  INSURANCE_TYPES,
  cleanInput,
  normalizeInsuranceType,
  parseInsuranceType,
  validateInsuranceType,
  parseYesNo,
  validatePhone,
  extractPhone,
  normalizePhone
}
