import validation from '../../utils/validation.js'

export function validatePhoneHandler(phone) {
  const { validatePhone } = validation
  return validatePhone(phone)
}
