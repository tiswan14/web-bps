import { NextRequest, NextResponse } from 'next/server'

import { ApiError, requireApiUser, withApi } from '@/lib/api'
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
  request: NextRequest,
  context: RouteContext,
) => {
  await requireApiUser()

  const { id } = await context.params
  const dispositionParam = request.nextUrl.searchParams.get('disposition')
  const disposition = dispositionParam === 'inline' ? 'inline' : 'attachment'

  const arsip = await prisma.arsipDokumen.findUnique({
    where: {
      id,
    },
    select: {
      googleDriveFileId: true,
      googleDriveFileName: true,
      googleDriveMimeType: true,
    },
  })

  if (!arsip) {
    throw new ApiError(
      404,
      'ARSIP_NOT_FOUND',
      'Dokumen arsip tidak ditemukan.',
    )
  }

  if (!arsip.googleDriveFileId) {
    throw new ApiError(
      404,
      'DRIVE_FILE_MISSING',
      'ID file Google Drive belum tersedia. Silakan unggah ulang dokumen bertanda tangan.',
    )
  }

  const drive = await getGoogleDriveClient()

  const isGoogleWorkspaceFile =
    arsip.googleDriveMimeType.startsWith('application/vnd.google-apps.')

  let file: Uint8Array
  let mimeType = arsip.googleDriveMimeType
  let filename = arsip.googleDriveFileName

  try {
    if (isGoogleWorkspaceFile) {
      const result = await drive.files.export(
        {
          fileId: arsip.googleDriveFileId,
          mimeType: 'application/pdf',
        },
        {
          responseType: 'arraybuffer',
        },
      )

      file = new Uint8Array(result.data as ArrayBuffer)
      mimeType = 'application/pdf'

      if (!filename.toLowerCase().endsWith('.pdf')) {
        filename = `${filename}.pdf`
      }
    } else {
      const result = await drive.files.get(
        {
          fileId: arsip.googleDriveFileId,
          alt: 'media',
        },
        {
          responseType: 'arraybuffer',
        },
      )

      file = new Uint8Array(result.data as ArrayBuffer)
    }
  } catch (err) {
    if (getDriveErrorStatus(err) === 404) {
      throw new ApiError(
        404,
        'DRIVE_FILE_NOT_FOUND',
        'File tidak ditemukan di Google Drive. Silakan unggah ulang dokumen bertanda tangan.',
      )
    }
    throw err
  }

  const buffer = new Uint8Array(file.byteLength)
  buffer.set(file)

  const body = new Blob([buffer.buffer], { type: mimeType })

  return new NextResponse(body, {
    headers: {
      'Content-Type': mimeType,
      'Content-Disposition': `${disposition}; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
})
