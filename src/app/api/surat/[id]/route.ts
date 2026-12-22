import type { NextRequest } from 'next/server'
import { ok, requireApiUser, withApi } from '@/lib/api'
import { parseJsonBody } from '@/lib/api-request'
import { updateSuratSchema } from '@/modules/surat-disposisi/schemas/surat-disposisi.schema'
import { deleteSurat, getSuratById, updateSurat } from '@/modules/surat-disposisi/services/surat.server'

type RouteCtx = { params: Promise<{ id: string }> }

export const GET = withApi<RouteCtx>(async (_req: NextRequest, ctx) => {
  await requireApiUser()
  const { id } = await ctx.params
  return ok(await getSuratById(id))
})

export const PATCH = withApi<RouteCtx>(async (req: NextRequest, ctx) => {
  await requireApiUser()
  const { id } = await ctx.params
  const input = await parseJsonBody(req, updateSuratSchema)
  return ok(await updateSurat(id, input))
})

export const DELETE = withApi<RouteCtx>(async (_req: NextRequest, ctx) => {
  await requireApiUser()
  const { id } = await ctx.params
  return ok(await deleteSurat(id))
})
