import { NextResponse, type NextRequest } from 'next/server'

import { requireApiUser, withApi } from '@/lib/api'
import { DOCX_MIME_TYPE } from '@/modules/daftar-pengeluaran-riil/constants/daftar-pengeluaran-riil.constant'
import { generateDaftarPengeluaranRiilDocument } from '@/modules/daftar-pengeluaran-riil/services/daftar-pengeluaran-riil-document.server'

type RouteContext = {
  params: Promise<{ id: string }>
}

export const GET = withApi(
  async (_request: NextRequest, context: RouteContext) => {
    await requireApiUser()
    const { id } = await context.params

    const { buffer, namaPelaksana } =
      await generateDaftarPengeluaranRiilDocument(id)

    const safeName = namaPelaksana.replace(/[\\/:*?"<>|]/g, '-').trim()
    const filename = `Daftar-Pengeluaran-Riil-${safeName}.docx`

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': DOCX_MIME_TYPE,
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
        'Cache-Control': 'no-store',
      },
    })
  },
)
