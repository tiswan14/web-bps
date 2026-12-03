import { NextRequest, NextResponse } from 'next/server'

import { withApi, requireApiUser } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { generateSuratPernyataanDocument } from '@/modules/surat-pernyataan/services/surat-pernyataan-document.server'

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

  const buffer = await generateSuratPernyataanDocument(id)

  const suratPernyataan = await prisma.suratPernyataan.findUniqueOrThrow({
    where: { id },
    select: {
      pegawai: {
        select: {
          nama: true,
        },
      },
    },
  })

  const safeName = suratPernyataan.pegawai.nama
    .replace(/[\\/:*?"<>|]/g, '-')
    .trim()

  const filename = `Surat-Pernyataan-${safeName}.docx`

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Cache-Control': 'no-store',
    },
  })
})
