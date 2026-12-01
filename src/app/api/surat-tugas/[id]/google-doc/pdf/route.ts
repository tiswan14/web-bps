import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { withApi } from '@/lib/api'
import { getGoogleDriveClient } from '@/lib/google/drive'
import { authorizeSuratTugas } from '@/modules/surat-tugas/services/surat-tugas.server'

type RouteContext = {
  params: Promise<{
    id: string
  }>
}

export const GET = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await authorizeSuratTugas(['surat.view'])

  const { id } = await context.params

  const suratTugas = await prisma.suratTugas.findUnique({
    where: { id },
    select: {
      nomorSurat: true,
      googleDocId: true,
    },
  })

  if (!suratTugas) {
    return NextResponse.json(
      { success: false, message: 'Surat Tugas tidak ditemukan' },
      { status: 404 },
    )
  }

  if (!suratTugas.googleDocId) {
    return NextResponse.json(
      { success: false, message: 'Google Docs belum dibuat' },
      { status: 404 },
    )
  }

  const drive = await getGoogleDriveClient()

  const result = await drive.files.export(
    {
      fileId: suratTugas.googleDocId,
      mimeType: 'application/pdf',
    },
    {
      responseType: 'arraybuffer',
    },
  )

  const filename = `Surat-Tugas-${suratTugas.nomorSurat}.pdf`

  return new NextResponse(new Uint8Array(result.data as ArrayBuffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'no-store',
    },
  })
})
