import { NextRequest, NextResponse } from 'next/server'

import { withApi } from '@/lib/api'
import { authorizeSuratTugas } from '@/modules/surat-tugas/services/surat-tugas.server'
import { generateGoogleDocs } from '@/modules/surat-tugas/services/surat-tugas-google-drive.server'

type RouteContext = {
  params: Promise<{
    id: string
  }>
}

export const POST = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await authorizeSuratTugas(['surat.view'])

  const { id } = await context.params
  const document = await generateGoogleDocs(id)

  return NextResponse.json({
    success: true,
    message: 'Dokumen Google Docs berhasil dibuat',
    data: document,
  })
})
