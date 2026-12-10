import { del, get, put } from '@vercel/blob'

import { Prisma } from '@/generated/prisma/client'
import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'

export const ARSIP_MAX_SIZE = 10 * 1024 * 1024

type ArsipDefinition = {
  extension: string
  signature: readonly number[]
}

const ALLOWED_TYPES = new Map<string, ArsipDefinition>([
  ['application/pdf', { extension: 'pdf', signature: [0x25, 0x50, 0x44, 0x46] }],
  ['application/msword', { extension: 'doc', signature: [0xd0, 0xcf, 0x11, 0xe0] }],
  [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    { extension: 'docx', signature: [0x50, 0x4b, 0x03, 0x04] },
  ],
  ['image/jpeg', { extension: 'jpg', signature: [0xff, 0xd8, 0xff] }],
  ['image/png', { extension: 'png', signature: [0x89, 0x50, 0x4e, 0x47] }],
])

export const arsipSelect = {
  id: true,
  namaFile: true,
  mimeType: true,
  ukuran: true,
  uploadedAt: true,
} satisfies Prisma.DaftarPengeluaranRiilArsipSelect

type ArsipRecord = {
  id: string
  namaFile: string
  mimeType: string
  ukuran: bigint
  uploadedAt: Date
}

export function toArsipDto(arsip: ArsipRecord) {
  return {
    ...arsip,
    ukuran: Number(arsip.ukuran),
  }
}

function sanitizeFileName(name: string) {
  const cleaned = Array.from(name)
    .filter((char) => {
      const code = char.charCodeAt(0)

      return code > 31 && code !== 127 && char !== '/' && char !== '\\'
    })
    .join('')
    .trim()

  return (cleaned || 'arsip').slice(0, 255)
}

async function validateFile(file: File) {
  if (file.size === 0) {
    throw new ApiError(400, 'FILE_EMPTY', 'File arsip kosong.')
  }

  if (file.size > ARSIP_MAX_SIZE) {
    throw new ApiError(
      413,
      'FILE_TOO_LARGE',
      'Ukuran file arsip maksimal 10 MB.',
    )
  }

  const definition = ALLOWED_TYPES.get(file.type)

  if (!definition) {
    throw new ApiError(
      415,
      'FILE_TYPE_NOT_ALLOWED',
      'Format file harus PDF, DOC, DOCX, JPG, atau PNG.',
    )
  }

  const header = new Uint8Array(
    await file.slice(0, definition.signature.length).arrayBuffer(),
  )

  const valid = definition.signature.every(
    (byte, index) => header[index] === byte,
  )

  if (!valid) {
    throw new ApiError(
      415,
      'FILE_CONTENT_INVALID',
      'Isi file tidak sesuai dengan formatnya.',
    )
  }

  return definition
}

export async function uploadArsip(
  daftarPengeluaranRiilId: string,
  file: File,
) {
  const definition = await validateFile(file)

  const daftarPengeluaranRiil = await prisma.daftarPengeluaranRiil.findUnique({
    where: { id: daftarPengeluaranRiilId },
    select: { id: true },
  })

  if (!daftarPengeluaranRiil) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Daftar pengeluaran riil tidak ditemukan.',
    )
  }

  const blob = await put(
    `daftar-pengeluaran-riil/${daftarPengeluaranRiilId}/arsip.${definition.extension}`,
    file,
    {
      access: 'private',
      addRandomSuffix: true,
      contentType: file.type,
    },
  )

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.daftarPengeluaranRiilArsip.findUnique({
        where: { daftarPengeluaranRiilId },
        select: { id: true, pathname: true },
      })

      const data = {
        pathname: blob.pathname,
        namaFile: sanitizeFileName(file.name),
        mimeType: file.type,
        ukuran: BigInt(file.size),
      }

      const arsip = existing
        ? await tx.daftarPengeluaranRiilArsip.update({
          where: { id: existing.id },
          data,
          select: arsipSelect,
        })
        : await tx.daftarPengeluaranRiilArsip.create({
          data: {
            daftarPengeluaranRiilId,
            ...data,
          },
          select: arsipSelect,
        })

      await tx.daftarPengeluaranRiil.update({
        where: { id: daftarPengeluaranRiilId },
        data: { status: 'DIARSIPKAN' },
      })

      return {
        arsip,
        previousPathname: existing?.pathname ?? null,
      }
    })

    if (result.previousPathname) {
      await del(result.previousPathname).catch((error: unknown) => {
        console.error('Gagal menghapus arsip Blob lama:', error)
      })
    }

    return toArsipDto(result.arsip)
  } catch (error) {
    await del(blob.pathname).catch((deleteError: unknown) => {
      console.error('Gagal membersihkan file Blob yatim:', deleteError)
    })

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ApiError(
        409,
        'ARSIP_CONFLICT',
        'Arsip sedang diperbarui. Silakan coba kembali.',
      )
    }

    throw error
  }
}

export async function getArsipForDownload(daftarPengeluaranRiilId: string) {
  const arsip = await prisma.daftarPengeluaranRiilArsip.findUnique({
    where: { daftarPengeluaranRiilId },
    select: {
      pathname: true,
      namaFile: true,
      mimeType: true,
    },
  })

  if (!arsip) {
    throw new ApiError(
      404,
      'ARSIP_NOT_FOUND',
      'Arsip daftar pengeluaran riil belum diunggah.',
    )
  }

  const result = await get(arsip.pathname, { access: 'private' })

  if (!result || result.statusCode !== 200 || !result.stream) {
    throw new ApiError(
      404,
      'ARSIP_FILE_MISSING',
      'File arsip tidak ditemukan di penyimpanan.',
    )
  }

  return {
    stream: result.stream,
    namaFile: arsip.namaFile,
    mimeType: arsip.mimeType,
  }
}

export async function deleteArsip(daftarPengeluaranRiilId: string) {
  const arsip = await prisma.daftarPengeluaranRiilArsip.findUnique({
    where: { daftarPengeluaranRiilId },
    select: { id: true, pathname: true },
  })

  if (!arsip) {
    throw new ApiError(
      404,
      'ARSIP_NOT_FOUND',
      'Arsip daftar pengeluaran riil belum diunggah.',
    )
  }

  await prisma.$transaction([
    prisma.daftarPengeluaranRiilArsip.delete({
      where: { id: arsip.id },
    }),
    prisma.daftarPengeluaranRiil.update({
      where: { id: daftarPengeluaranRiilId },
      data: { status: 'DRAFT' },
    }),
  ])

  await del(arsip.pathname).catch((error: unknown) => {
    console.error('Gagal menghapus file arsip dari Blob:', error)
  })
}
