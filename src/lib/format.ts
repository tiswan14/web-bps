const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

const tanggalFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatRupiah(value: number) {
  return rupiahFormatter.format(value)
}

export function formatTanggal(value: string | null | undefined) {
  if (!value) return '-'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '-'

  return tanggalFormatter.format(date)
}

// Nilai ISO dari API (2026-12-09T00:00:00.000Z) menjadi YYYY-MM-DD untuk input date.
export function toDateInput(value: string) {
  return value.slice(0, 10)
}

// Tanggal hari ini menurut zona waktu lokal perangkat, format YYYY-MM-DD.
export function getTodayDateInput() {
  const now = new Date()

  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10)
}
