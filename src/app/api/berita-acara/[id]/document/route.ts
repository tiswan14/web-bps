import { NextRequest, NextResponse } from 'next/server'

import { withApi, requireApiUser } from '@/lib/api'
import { generateBeritaAcaraDocument } from '@/modules/berita-acara/services/berita-acara-document.server'

type Ctx = { params: Promise<{ id: string }> }

export const GET = withApi(async (_request: NextRequest, { params }: Ctx) => {
  await requireApiUser()
  const { buffer, filename } = await generateBeritaAcaraDocument((await params).id)

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'no-store',
    },
  })
})
