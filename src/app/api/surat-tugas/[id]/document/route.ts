import { NextRequest, NextResponse } from 'next/server'

import { withApi } from '@/lib/api'
import { authorizeSuratTugas } from '@/modules/surat-tugas/services/surat-tugas.server'
import { generateSuratTugasDocument } from '@/modules/surat-tugas/services/surat-tugas-document.server'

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
  const buffer = await generateSuratTugasDocument(id)

  const suratTugas = await import('@/lib/prisma').then(({ prisma }) =>
    prisma.suratTugas.findUniqueOrThrow({
      where: { id },
      select: {
        nomorSurat: true,
      },
    }),
  )

  const filename = `Surat-Tugas-${suratTugas.nomorSurat}.docx`

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'no-store',
    },
  })
})
