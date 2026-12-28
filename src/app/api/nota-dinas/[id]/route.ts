import { NextRequest } from 'next/server'
import { ApiError, ok, withApi, requireApiUser } from '@/lib/api'
import { notaDinasUpdateSchema } from '@/modules/nota-dinas/schemas/nota-dinas.schema'
import { deleteNotaDinas, updateNotaDinas } from '@/modules/nota-dinas/services/nota-dinas.server'

export const DELETE = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const id = request.nextUrl.pathname.split('/').pop()!
  return ok(await deleteNotaDinas(id))
})

export const PATCH = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const id = request.nextUrl.pathname.split('/').pop()!
  const parsed = notaDinasUpdateSchema.safeParse(await request.json())
  if (!parsed.success) {
    throw new ApiError(400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Data tidak valid.')
  }
  return ok(await updateNotaDinas(id, parsed.data))
})
