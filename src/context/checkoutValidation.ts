export function validarNumeroCartaoLuhn(value: string): boolean {
  const digits = value.replace(/\D/g, "")
  if (digits.length < 13 || digits.length > 19) return false

  let sum = 0
  let doubleDigit = false

  for (let index = digits.length - 1; index >= 0; index--) {
    let digit = Number(digits[index])

    if (doubleDigit) {
      digit *= 2
      if (digit > 9) digit -= 9
    }

    sum += digit
    doubleDigit = !doubleDigit
  }

  return sum % 10 === 0
}

// A demonstração aceita apenas números de cartão de teste públicos e bem
// conhecidos. Um cartão real nunca deve ser necessário (nem aceite) aqui.
const NUMEROS_CARTAO_TESTE = new Set([
  "4111111111111111", // Visa de teste
  "4012888888881881", // Visa de teste
  "5555555555554444", // Mastercard de teste
  "2223003122003222", // Mastercard (série 2) de teste
  "378282246310005", // Amex de teste
  "371449635398431", // Amex de teste
  "6011111111111117", // Discover de teste
])

export function validarNumeroCartaoTeste(value: string): boolean {
  const digits = value.replace(/\D/g, "")
  return NUMEROS_CARTAO_TESTE.has(digits) && validarNumeroCartaoLuhn(digits)
}

export function validarValidadeCartao(value: string, now = new Date()): boolean {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value)
  if (!match) return false

  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1

  return year > currentYear || (year === currentYear && month >= currentMonth)
}

export function normalizarTelemovelPortugues(value: string): string {
  let digits = value.replace(/\D/g, "")
  if (digits.startsWith("00351")) digits = digits.slice(5)
  else if (digits.length === 12 && digits.startsWith("351")) digits = digits.slice(3)
  return digits
}

export function validarTelemovelPortugues(value: string): boolean {
  return /^9\d{8}$/.test(normalizarTelemovelPortugues(value))
}

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/

export function validarEmail(value: string): boolean {
  const email = value.trim()
  if (!EMAIL_RE.test(email)) return false
  const dominio = email.slice(email.lastIndexOf("@") + 1)
  const tld = dominio.slice(dominio.lastIndexOf(".") + 1)
  return tld.length >= 2
}
