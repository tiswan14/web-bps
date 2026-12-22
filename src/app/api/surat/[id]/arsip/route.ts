import type { NextRequest } from 'next/server'
import { ApiError, ok, requireApiUser, withApi } from '@/lib/api'
import { deleteSuratArsip, getSuratArsipForDownload, uploadSuratArsip } from '@/modules/surat-disposisi/services/surat-arsip.server'

type RouteCtx = { params: Promise<{ id: string }> }

export const GET = withApi<RouteCtx>(async (req: NextRequest, ctx) => {
  await requireApiUser()
  const { id } = await ctx.params
  const file = await getSuratArsipForDownload(id)
  const download = req.nextUrl.searchParams.get('download') === '1'
  const safeAscii = file.namaFile.replace(/[^a-zA-Z0-9._ -]/g, '_')
  const disposition = download ? 'attachment' : 'inline'
  return new Response(file.stream, {
    status: 200,
    headers: {
      'Content-Type': file.mimeType,
      'Content-Disposition': `${disposition}; filename="${safeAscii}"; filename*=UTF-8''${encodeURIComponent(file.namaFile)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
})

export const POST = withApi<RouteCtx>(async (req: NextRequest, ctx) => {
  await requireApiUser()
  const { id } = await ctx.params
  const formData = await req.formData().catch(() => { throw new ApiError(400, 'INVALID_FORM_DATA', 'Permintaan harus berupa multipart/form-data.') })
  const file = formData.get('file')
  if (!(file instanceof File)) throw new ApiError(400, 'FILE_REQUIRED', 'File arsip wajib dipilih.')
  return ok(await uploadSuratArsip(id, file))
})

export const DELETE = withApi<RouteCtx>(async (_req: NextRequest, ctx) => {
  await requireApiUser()
  const { id } = await ctx.params
  await deleteSuratArsip(id)
  return ok({ deleted: true })
})
