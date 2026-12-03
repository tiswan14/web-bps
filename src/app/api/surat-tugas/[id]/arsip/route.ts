import { NextRequest, NextResponse } from 'next/server'

import { ApiError, ok, withApi } from '@/lib/api'
import { authorizeSuratTugas } from '@/modules/surat-tugas/services/surat-tugas.server'
import {
  deleteArsip,
  getArsipForDownload,
  uploadArsip,
} from '@/modules/surat-tugas/services/surat-tugas-arsip.server'

type RouteContext = {
  params: Promise<{
    id: string
  }>
}

export const GET = withApi(async (
  request: NextRequest,
  context: RouteContext,
) => {
  await authorizeSuratTugas(['surat.view'])

  const { id } = await context.params
  const arsip = await getArsipForDownload(id)

  const disposition =
    request.nextUrl.searchParams.get('download') === '1'
      ? 'attachment'
      : 'inline'

  return new NextResponse(arsip.stream, {
    headers: {
      'Content-Type': arsip.mimeType,
      'Content-Disposition': `${disposition}; filename*=UTF-8''${encodeURIComponent(arsip.namaFile)}`,
      'Cache-Control': 'private, no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
  })
})

export const POST = withApi(async (
  request: NextRequest,
  context: RouteContext,
) => {
  await authorizeSuratTugas(['surat.update'])

  const { id } = await context.params
  const formData = await request.formData().catch(() => null)
  const file = formData?.get('file')

  if (!(file instanceof File)) {
    throw new ApiError(400, 'FILE_REQUIRED', 'File arsip wajib dipilih.')
  }

  const arsip = await uploadArsip(id, file)

  return ok(arsip, 201)
})

export const DELETE = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await authorizeSuratTugas(['surat.delete'])

  const { id } = await context.params
  await deleteArsip(id)

  return ok({
    id,
    message: 'Arsip surat tugas berhasil dihapus.',
  })
})
