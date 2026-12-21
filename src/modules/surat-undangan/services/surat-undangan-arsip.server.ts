import { del, get, put } from '@vercel/blob'

import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'

const MAX_FILE_SIZE = 4 * 1024 * 1024

function sanitizeFileName(name: string) {
  const tanpaKontrol = Array.from(name)
    .filter((char) => char.charCodeAt(0) >= 32)
    .join('')
  const bersih = tanpaKontrol.replace(/[\\/:*?"<>|]/g, '-').trim()

  return (bersih || 'arsip.pdf').slice(0, 255)
}

async function validatePdf(file: File) {
  if (file.type !== 'application/pdf') {
    throw new ApiError(
      400,
      'INVALID_FILE_TYPE',
      'File arsip harus berformat PDF.',
    )
  }

  if (file.size === 0) {
    throw new ApiError(400, 'EMPTY_FILE', 'File arsip kosong.')
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new ApiError(413, 'FILE_TOO_LARGE', 'Ukuran file maksimal 4 MB.')
  }

  const header = await file.slice(0, 5).text()

  if (header !== '%PDF-') {
    throw new ApiError(
      400,
      'INVALID_FILE_CONTENT',
      'Isi file bukan PDF yang valid.',
    )
  }
}

export async function uploadArsip(id: string, file: File) {
  await validatePdf(file)

  const surat = await prisma.suratUndangan.findUnique({
    where: { id },
    select: { arsipPathname: true },
  })

  if (!surat) {
    throw new ApiError(404, 'NOT_FOUND', 'Surat undangan tidak ditemukan.')
  }

  if (surat.arsipPathname) {
    throw new ApiError(
      409,
      'ARSIP_EXISTS',
      'Arsip sudah ada. Hapus arsip lama terlebih dahulu.',
    )
  }

  const blob = await put(`surat-undangan/${id}/arsip.pdf`, file, {
    access: 'private',
    addRandomSuffix: true,
    contentType: 'application/pdf',
  })

  try {
    return await prisma.suratUndangan.update({
      where: { id, arsipPathname: null },
      data: {
        arsipUrl: blob.url,
        arsipPathname: blob.pathname,
        arsipNamaFile: sanitizeFileName(file.name),
        arsipTipeFile: 'application/pdf',
        arsipUkuran: file.size,
        arsipDiunggahPada: new Date(),
        status: 'DIARSIPKAN',
      },
      omit: { arsipUrl: true, arsipPathname: true },
    })
  } catch (error) {
    await del(blob.pathname).catch((deleteError: unknown) => {
      console.error('Gagal membersihkan file Blob yatim:', deleteError)
    })

    if ((error as { code?: string }).code === 'P2025') {
      throw new ApiError(
        409,
        'ARSIP_CONFLICT',
        'Arsip sedang diperbarui. Silakan coba kembali.',
      )
    }

    throw error
  }
}

export async function getArsipForDownload(id: string) {
  const surat = await prisma.suratUndangan.findUnique({
    where: { id },
    select: {
      arsipPathname: true,
      arsipNamaFile: true,
      arsipTipeFile: true,
    },
  })

  if (!surat?.arsipPathname) {
    throw new ApiError(
      404,
      'ARSIP_NOT_FOUND',
      'Arsip surat undangan belum diunggah.',
    )
  }

  const result = await get(surat.arsipPathname, { access: 'private' })

  if (!result || result.statusCode !== 200 || !result.stream) {
    throw new ApiError(
      404,
      'ARSIP_FILE_MISSING',
      'File arsip tidak ditemukan di penyimpanan.',
    )
  }

  return {
    stream: result.stream,
    namaFile: surat.arsipNamaFile ?? 'arsip.pdf',
    mimeType: surat.arsipTipeFile ?? 'application/pdf',
  }
}

export async function deleteArsip(id: string) {
  const surat = await prisma.suratUndangan.findUnique({
    where: { id },
    select: { arsipPathname: true },
  })

  if (!surat?.arsipPathname) {
    throw new ApiError(
      404,
      'ARSIP_NOT_FOUND',
      'Arsip surat undangan belum diunggah.',
    )
  }

  await prisma.suratUndangan.update({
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

  await del(surat.arsipPathname).catch((error: unknown) => {
    console.error('Gagal menghapus file arsip dari Blob:', error)
  })
}
