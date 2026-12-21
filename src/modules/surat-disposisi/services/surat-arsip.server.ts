import { del, get, put } from '@vercel/blob'
import { Prisma } from '@/generated/prisma/client'
import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'

export const SURAT_ARSIP_MAX_SIZE = 10 * 1024 * 1024
type ArsipDef = { extension: string; signature: readonly number[] }
const ALLOWED_TYPES = new Map<string, ArsipDef>([
  ['application/pdf', { extension: 'pdf', signature: [0x25, 0x50, 0x44, 0x46] }],
  ['application/msword', { extension: 'doc', signature: [0xd0, 0xcf, 0x11, 0xe0] }],
  ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', { extension: 'docx', signature: [0x50, 0x4b, 0x03, 0x04] }],
  ['image/jpeg', { extension: 'jpg', signature: [0xff, 0xd8, 0xff] }],
  ['image/png', { extension: 'png', signature: [0x89, 0x50, 0x4e, 0x47] }],
])

export const suratArsipSelect = {
  id: true, namaFile: true, mimeType: true, ukuran: true, uploadedAt: true,
} satisfies Prisma.SuratArsipSelect

export function toSuratArsipDto(a: { id: string; namaFile: string; mimeType: string; ukuran: bigint; uploadedAt: Date }) {
  return { ...a, ukuran: Number(a.ukuran), uploadedAt: a.uploadedAt.toISOString() }
}

function cleanName(name: string, ext: string) {
  const s = name.replace(/[\\/:*?"<>|]+/g, '_').replace(/[\x00-\x1f]/g, '').trim().slice(0, 255)
  return s || `arsip.${ext}`
}

export async function uploadSuratArsip(suratId: string, file: File) {
  if (file.size <= 0) throw new ApiError(400, 'FILE_EMPTY', 'File arsip tidak boleh kosong.')
  if (file.size > SURAT_ARSIP_MAX_SIZE) throw new ApiError(413, 'FILE_TOO_LARGE', 'Ukuran file maksimal 10 MB.')
  const def = ALLOWED_TYPES.get(file.type)
  if (!def) throw new ApiError(415, 'FILE_TYPE_NOT_ALLOWED', 'Format didukung: PDF, DOC, DOCX, JPG, PNG.')
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer())
  if (!def.signature.every((b, i) => head[i] === b)) throw new ApiError(415, 'FILE_SIGNATURE_INVALID', 'Isi file tidak sesuai formatnya.')
  const exists = await prisma.surat.findUnique({ where: { id: suratId }, select: { id: true } })
  if (!exists) throw new ApiError(404, 'SURAT_NOT_FOUND', 'Surat tidak ditemukan.')
  const namaFile = cleanName(file.name, def.extension)
  const blob = await put(`surat/${suratId}/arsip.${def.extension}`, file, { access: 'private', addRandomSuffix: true })
  try {
    const result = await prisma.$transaction(async (tx) => {
      const prev = await tx.suratArsip.findUnique({ where: { suratId }, select: { pathname: true } })
      const data = { pathname: blob.pathname, namaFile, mimeType: file.type, ukuran: BigInt(file.size), uploadedAt: new Date() }
      const arsip = await tx.suratArsip.upsert({ where: { suratId }, create: { suratId, ...data }, update: data, select: suratArsipSelect })
      return { arsip, previousPathname: prev?.pathname ?? null }
    })
    if (result.previousPathname) await del(result.previousPathname).catch((e: unknown) => console.error('Gagal hapus blob lama:', e))
    return toSuratArsipDto(result.arsip)
  } catch (err) {
    await del(blob.pathname).catch((e: unknown) => console.error('Gagal hapus blob yatim:', e))
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') throw new ApiError(404, 'SURAT_NOT_FOUND', 'Surat tidak ditemukan.')
    throw err
  }
}

export async function getSuratArsipForDownload(suratId: string) {
  const arsip = await prisma.suratArsip.findUnique({ where: { suratId }, select: { pathname: true, namaFile: true, mimeType: true } })
  if (!arsip) throw new ApiError(404, 'ARSIP_NOT_FOUND', 'File arsip belum diunggah.')
  const result = await get(arsip.pathname, { access: 'private' })
  if (!result || result.statusCode !== 200 || !result.stream) throw new ApiError(404, 'ARSIP_FILE_MISSING', 'File arsip tidak ditemukan di penyimpanan.')
  return { stream: result.stream, mimeType: arsip.mimeType, namaFile: arsip.namaFile }
}

export async function deleteSuratArsip(suratId: string) {
  const arsip = await prisma.suratArsip.findUnique({ where: { suratId }, select: { pathname: true } })
  if (!arsip) throw new ApiError(404, 'ARSIP_NOT_FOUND', 'File arsip tidak ditemukan.')
  await prisma.suratArsip.delete({ where: { suratId } })
  await del(arsip.pathname).catch((e: unknown) => console.error('Gagal hapus blob:', e))
}
