import { NextRequest } from 'next/server'

import { ApiError, ok, withApi } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { getGoogleDriveClient } from '@/lib/google/drive'
import { suratPernyataanSchema } from '@/modules/surat-pernyataan/schemas/surat-pernyataan.schema'
import { parseTanggalSuratPernyataan } from '@/modules/surat-pernyataan/services/surat-pernyataan.server'

type RouteContext = {
  params: Promise<{
    id: string
  }>
}

export const GET = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  const { id } = await context.params

  const suratPernyataan = await prisma.suratPernyataan.findUnique({
    where: { id },
    include: {
      pegawai: {
        select: {
          id: true,
          nama: true,
          jabatan: true,
          nipBaru: true,
        },
      },
    },
  })

  if (!suratPernyataan) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Surat pernyataan tidak ditemukan.',
    )
  }

  return ok(suratPernyataan)
})

export const PATCH = withApi(async (
  request: NextRequest,
  context: RouteContext,
) => {
  const { id } = await context.params
  const body: unknown = await request.json()
  const validation = suratPernyataanSchema.safeParse(body)

  if (!validation.success) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      validation.error.issues[0]?.message ?? 'Data surat pernyataan tidak valid.',
    )
  }

  const data = validation.data

  const existing = await prisma.suratPernyataan.findUnique({
    where: { id },
    select: { id: true },
  })

  if (!existing) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Surat pernyataan tidak ditemukan.',
    )
  }

  const pegawai = await prisma.pegawai.findFirst({
    where: {
      id: data.pegawaiId,
      aktif: true,
    },
    select: { id: true },
  })

  if (!pegawai) {
    throw new ApiError(
      404,
      'EMPLOYEE_NOT_FOUND',
      'Pegawai tidak ditemukan atau sudah tidak aktif.',
    )
  }

  try {
    const suratPernyataan = await prisma.suratPernyataan.update({
      where: { id },
      data: {
        pegawaiId: pegawai.id,
        nomorSurat: data.nomorSurat,
        jenisPerjalanan: data.jenisPerjalanan,
        tanggalPelaksanaan: parseTanggalSuratPernyataan(
          data.tanggalPelaksanaan,
          'Tanggal pelaksanaan',
        ),
        tanggalSurat: parseTanggalSuratPernyataan(
          data.tanggalSurat,
          'Tanggal surat',
        ),
      },
      include: {
        pegawai: {
          select: {
            id: true,
            nama: true,
            jabatan: true,
            nipBaru: true,
          },
        },
      },
    })

    return ok(suratPernyataan)
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      throw new ApiError(
        409,
        'DUPLICATE_LETTER_NUMBER',
        'Nomor Surat Pernyataan sudah digunakan.',
      )
    }

    throw error
  }
})

export const DELETE = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  const { id } = await context.params

  const existing = await prisma.suratPernyataan.findUnique({
    where: { id },
    select: { id: true },
  })

  if (!existing) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Surat pernyataan tidak ditemukan.',
    )
  }

  // Cari data arsip dokumen yang terhubung berdasarkan sumberDokumenId
  const arsip = await prisma.arsipDokumen.findFirst({
    where: {
      sumberModul: 'SURAT_PERNYATAAN',
      sumberDokumenId: id,
    },
    select: {
      id: true,
      googleDriveFileId: true,
    },
  })

  // Hapus file di Google Drive jika ada
  if (arsip?.googleDriveFileId) {
    try {
      const drive = await getGoogleDriveClient()
      await drive.files.delete({
        fileId: arsip.googleDriveFileId,
      })
    } catch (driveError) {
      console.error('Gagal menghapus file di Google Drive:', driveError)
    }
  }

  // Hapus data ArsipDokumen dan SuratPernyataan secara transaksional
  await prisma.$transaction(async (tx) => {
    if (arsip) {
      await tx.arsipDokumen.delete({
        where: { id: arsip.id },
      })
    }

    await tx.suratPernyataan.delete({
      where: { id },
    })
  })

  return ok({ id, message: 'Surat pernyataan dan arsip terkait berhasil dihapus.' })
})
