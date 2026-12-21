import { NextRequest, NextResponse } from 'next/server'

import { withApi, requireApiUser } from '@/lib/api'
import { generateSuratUndanganDocument } from '@/modules/surat-undangan/services/surat-undangan-document.server'

type RouteContext = {
  params: Promise<{
    id: string
  }>
}

export const GET = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await requireApiUser()
  const { id } = await context.params

  const { buffer, filename } = await generateSuratUndanganDocument(id)

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'no-store',
    },
  })
})
