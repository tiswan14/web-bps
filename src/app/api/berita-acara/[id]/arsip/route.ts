import { NextRequest, NextResponse } from 'next/server'

import { ApiError, ok, withApi, requireApiUser } from '@/lib/api'
import { deleteArsip, getArsipForDownload, uploadArsip } from '@/modules/berita-acara/services/berita-acara-arsip.server'

type Ctx = { params: Promise<{ id: string }> }

export const GET = withApi(async (request: NextRequest, { params }: Ctx) => {
  await requireApiUser()
  const arsip = await getArsipForDownload((await params).id)
  const mode = request.nextUrl.searchParams.get('download') === '1' ? 'attachment' : 'inline'

  return new NextResponse(arsip.stream, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${mode}; filename*=UTF-8''${encodeURIComponent(arsip.namaFile)}`,
      'Cache-Control': 'private, no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
  })
})

export const POST = withApi(async (request: NextRequest, { params }: Ctx) => {
  await requireApiUser()
  const file = (await request.formData().catch(() => null))?.get('file')
  if (!(file instanceof File)) throw new ApiError(400, 'FILE_REQUIRED', 'File arsip wajib dipilih.')
  return ok(await uploadArsip((await params).id, file), 201)
})

export const DELETE = withApi(async (_request: NextRequest, { params }: Ctx) => {
  await requireApiUser()
  const { id } = await params
  await deleteArsip(id)
  return ok({ id })
})
