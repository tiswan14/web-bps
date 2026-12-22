import type { NextRequest } from 'next/server'
import { ok, requireApiUser, withApi } from '@/lib/api'
import { parseJsonBody } from '@/lib/api-request'
import { updateDisposisiSchema } from '@/modules/surat-disposisi/schemas/surat-disposisi.schema'
import { deleteDisposisi, getDisposisiById, updateDisposisi } from '@/modules/surat-disposisi/services/disposisi.server'

type RouteCtx = { params: Promise<{ id: string }> }

export const GET = withApi<RouteCtx>(async (_req: NextRequest, ctx) => {
  await requireApiUser()
  const { id } = await ctx.params
  return ok(await getDisposisiById(id))
})

export const PATCH = withApi<RouteCtx>(async (req: NextRequest, ctx) => {
  await requireApiUser()
  const { id } = await ctx.params
  const input = await parseJsonBody(req, updateDisposisiSchema)
  return ok(await updateDisposisi(id, input))
})

export const DELETE = withApi<RouteCtx>(async (_req: NextRequest, ctx) => {
  await requireApiUser()
  const { id } = await ctx.params
  return ok(await deleteDisposisi(id))
})
