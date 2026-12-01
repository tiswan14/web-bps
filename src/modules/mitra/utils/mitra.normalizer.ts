export function normalizeText(value: unknown): string | null {
  if (typeof value !== 'string') return null

  const text = value.replace(/\s+/g, ' ').trim()

  return text === '' || text === '-' ? null : text
}

export function normalizeDigits(value: unknown): string | null {
  const digits = normalizeText(value)?.replace(/\D/g, '')

  return digits || null
}

export function normalizePhone(value: unknown): string | null {
  const digits = normalizeDigits(value)

  if (!digits) return null

  if (digits.startsWith('62')) {
    return `0${digits.slice(2)}`
  }

  if (digits.startsWith('00')) {
    return digits.slice(1)
  }

  if (digits.startsWith('8')) {
    return `0${digits}`
  }

  return digits
}

const BANK_ALIASES: Record<string, string> = {
  'BANK MANDIRI': 'MANDIRI',
  'MANDIRI': 'MANDIRI',
  '(014) BANK BCA': 'BCA',
  'BANK BCA': 'BCA',
  'BCA': 'BCA',
  'SEA BANK': 'SEABANK',
  'BANK SEABANK': 'SEABANK',
  'BSI': 'BSI',
  'BANK SYARIAH INDONESIA': 'BSI',
  'BRI': 'BRI',
  'BANK BRI': 'BRI',
  'BNI': 'BNI',
  'BANK BNI': 'BNI',
  'BTN': 'BTN',
  'BANK BTN': 'BTN',
}

export function normalizeBank(value: unknown): string | null {
  const text = normalizeText(value)?.toUpperCase()

  if (!text || /^\d+$/.test(text)) return null

  return BANK_ALIASES[text] ?? text
}

export function normalizeKecamatan(value: unknown): string | null {
  const text = normalizeText(value)?.replace(/[,.]+$/, '').trim()

  if (!text) return null

  return text
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())
}
