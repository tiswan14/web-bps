import type { JenisSurat, SifatSurat } from '../types/surat-disposisi.type'

export const SURAT_ARSIP_MAX_SIZE = 10 * 1024 * 1024
export const SURAT_ARSIP_ACCEPTED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
] as const
export const SURAT_ARSIP_ACCEPT_ATTR = SURAT_ARSIP_ACCEPTED_TYPES.join(',')

export const ARSIP_MIME_LABEL: Record<string, string> = {
  'application/pdf': 'PDF',
  'application/msword': 'DOC',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
}

export const JENIS_SURAT_LABEL: Record<JenisSurat, string> = { MASUK: 'Surat Masuk', KELUAR: 'Surat Keluar' }
export const SIFAT_SURAT_LABEL: Record<SifatSurat, string> = { BIASA: 'Biasa', PENTING: 'Penting' }
export const PENGANTARAN_OPTIONS = ['Langsung', 'Pos / Ekspedisi', 'Email / Elektronik', 'Kurir', 'SRIKANDI'] as const
export const STATUS_SURAT_OPTIONS = ['Diterima', 'Diproses', 'Terkirim', 'Selesai', 'Diarsipkan'] as const

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatTanggalIso(iso: string): string {
  const d = new Date(`${iso}T00:00:00.000Z`)
  if (Number.isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d)
}

export function getTodayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function getTahunOptions(): number[] {
  const max = new Date().getFullYear() + 1
  const out: number[] = []
  for (let y = max; y >= 2022; y--) out.push(y)
  return out
}

export function isPreviewableMime(mimeType: string): boolean {
  return mimeType === 'application/pdf' || mimeType === 'image/jpeg' || mimeType === 'image/png'
}
