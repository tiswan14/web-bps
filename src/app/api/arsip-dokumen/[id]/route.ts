import { Prisma } from '@/generated/prisma/client'
import { NextRequest } from 'next/server'

import { ApiError, ok, requireApiUser, withApi } from '@/lib/api'
import { getGoogleDriveClient } from '@/lib/google/drive'
import { prisma } from '@/lib/prisma'

type RouteContext = {
  params: Promise<{
    id: string
  }>
}

function getDriveErrorStatus(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined
  const e = err as {
    code?: number | string
    status?: number
    response?: { status?: number }
  }
  const raw = e.response?.status ?? e.status ?? e.code
  const num = Number(raw)
  return Number.isFinite(num) ? num : undefined
}

export const GET = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await requireApiUser()

  const { id } = await context.params

  const data = await prisma.arsipDokumen.findUnique({
    where: {
      id,
    },
    include: {
      jenisDokumen: true,
      createdBy: {
        select: {
          id: true,
          username: true,
          pegawai: {
            select: {
              nama: true,
              jabatan: true,
            },
          },
        },
      },
    },
  })

  if (!data) {
    throw new ApiError(
      404,
      'ARSIP_NOT_FOUND',
      'Dokumen arsip tidak ditemukan.',
    )
  }

  return ok(data)
})

type RestoreHandler = (
  tx: Prisma.TransactionClient,
  sourceId: string,
) => Promise<void>

const sourceRestoreHandlers: Record<string, RestoreHandler> = {
  SURAT_TUGAS: async (tx, sourceId) => {
    const result = await tx.suratTugas.updateMany({
      where: {
        id: sourceId,
        status: 'DIARSIPKAN',
      },
      data: {
        status: 'DRAFT',
      },
    })

    if (result.count !== 1) {
      throw new ApiError(
        409,
        'SOURCE_RESTORE_FAILED',
        'Status Surat Tugas tidak dapat dikembalikan.',
      )
    }
  },
}

export const DELETE = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await requireApiUser()

  const { id } = await context.params

  const existing = await prisma.arsipDokumen.findUnique({
    where: { id },
    select: {
      id: true,
      sumber: true,
      sumberModul: true,
      sumberDokumenId: true,
      googleDriveFileId: true,
    },
  })

  if (!existing) {
    throw new ApiError(
      404,
      'ARSIP_NOT_FOUND',
      'Dokumen arsip tidak ditemukan.',
    )
  }

  if (existing.sumber === 'MODUL_SIMARLIN') {
    if (!existing.sumberModul || !existing.sumberDokumenId) {
      throw new ApiError(
        400,
        'INVALID_ARCHIVE_SOURCE',
        'Referensi dokumen sumber tidak lengkap.',
      )
    }

    const restoreHandler = sourceRestoreHandlers[existing.sumberModul]

    if (!restoreHandler) {
      throw new ApiError(
        400,
        'UNSUPPORTED_SOURCE_MODULE',
        `Handler pemulihan untuk modul ${existing.sumberModul} belum tersedia.`,
      )
    }

    await prisma.$transaction(async (tx) => {
      await restoreHandler(tx, existing.sumberDokumenId!)

      await tx.arsipDokumen.delete({
        where: { id },
      })
    })
  } else {
    await prisma.arsipDokumen.delete({
      where: { id },
    })
  }

  let driveCleanupPending = false

  if (existing.googleDriveFileId) {
    try {
      const drive = await getGoogleDriveClient()

      await drive.files.delete({
        fileId: existing.googleDriveFileId,
      })
    } catch (err) {
      if (getDriveErrorStatus(err) !== 404) {
        console.error('Gagal menghapus file arsip dari Google Drive:', err)
        driveCleanupPending = true
      }
    }
  }

  return ok({
    deleted: true,
    id,
    driveCleanupPending,
  })
})
