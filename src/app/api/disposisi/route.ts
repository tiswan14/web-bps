import type { NextRequest } from 'next/server'
import { ApiError, ok, requireApiUser, withApi } from '@/lib/api'
import { parseJsonBody } from '@/lib/api-request'
import { createDisposisiSchema, disposisiQuerySchema } from '@/modules/surat-disposisi/schemas/surat-disposisi.schema'
import { createDisposisi, getDisposisiList } from '@/modules/surat-disposisi/services/disposisi.server'

export const GET = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const query = Object.fromEntries([...request.nextUrl.searchParams].filter(([, v]) => v !== ''))
  const parsed = disposisiQuerySchema.safeParse(query)
  if (!parsed.success) throw new ApiError(400, 'INVALID_QUERY', parsed.error.issues[0]?.message ?? 'Parameter tidak valid.')
  return ok(await getDisposisiList(parsed.data))
})

export const POST = withApi(async (request: NextRequest) => {
  const user = await requireApiUser()
  const input = await parseJsonBody(request, createDisposisiSchema)
  return ok(await createDisposisi(input, user.id), 201)
})
