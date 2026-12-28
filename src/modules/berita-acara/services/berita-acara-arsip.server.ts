import { del, get, put } from '@vercel/blob'

import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'

const MAX_FILE_SIZE = 4 * 1024 * 1024

async function cariSurat(id: string) {
  const surat = await prisma.beritaAcara.findUnique({
    where: { id },
    select: { arsipPathname: true, arsipNamaFile: true },
  })
  if (!surat) throw new ApiError(404, 'NOT_FOUND', 'Berita acara tidak ditemukan.')
  return surat
}

export async function uploadArsip(id: string, file: File) {
  if (file.size === 0 || (await file.slice(0, 5).text()) !== '%PDF-') {
    throw new ApiError(400, 'INVALID_FILE', 'File harus PDF yang valid.')
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new ApiError(413, 'FILE_TOO_LARGE', 'Ukuran file maksimal 4 MB.')
  }
  if ((await cariSurat(id)).arsipPathname) {
    throw new ApiError(409, 'ARSIP_EXISTS', 'Arsip sudah ada. Hapus arsip lama dulu.')
  }

  const blob = await put(`berita-acara/${id}/arsip.pdf`, file, {
    access: 'private',
    addRandomSuffix: true,
    contentType: 'application/pdf',
  })

  try {
    return await prisma.beritaAcara.update({
      where: { id, arsipPathname: null },
      data: {
        arsipUrl: blob.url,
        arsipPathname: blob.pathname,
        arsipNamaFile: file.name.replace(/[\\/:*?"<>|]/g, '-').slice(0, 255),
        arsipTipeFile: 'application/pdf',
        arsipUkuran: file.size,
        arsipDiunggahPada: new Date(),
        status: 'DIARSIPKAN',
      },
      omit: { arsipUrl: true, arsipPathname: true },
    })
  } catch (error) {
    await del(blob.pathname).catch(console.error)
    throw error
  }
}

export async function getArsipForDownload(id: string) {
  const surat = await cariSurat(id)
  const hasil = surat.arsipPathname
    ? await get(surat.arsipPathname, { access: 'private' })
    : null

  if (!hasil || hasil.statusCode !== 200 || !hasil.stream) {
    throw new ApiError(404, 'ARSIP_NOT_FOUND', 'File arsip tidak ditemukan.')
  }
  return { stream: hasil.stream, namaFile: surat.arsipNamaFile ?? 'arsip.pdf' }
}

export async function deleteArsip(id: string) {
  const { arsipPathname } = await cariSurat(id)
  if (!arsipPathname) throw new ApiError(404, 'ARSIP_NOT_FOUND', 'Arsip belum diunggah.')

  await prisma.beritaAcara.update({
    where: { id },
    data: {
      arsipUrl: null,
      arsipPathname: null,
      arsipNamaFile: null,
      arsipTipeFile: null,
      arsipUkuran: null,
      arsipDiunggahPada: null,
      status: 'DRAFT',
    },
  })
  await del(arsipPathname).catch(console.error)
}
