import type { NextRequest } from 'next/server'
import { ApiError, ok, requireApiUser, withApi } from '@/lib/api'
import { parseJsonBody } from '@/lib/api-request'
import { createSuratSchema, suratQuerySchema } from '@/modules/surat-disposisi/schemas/surat-disposisi.schema'
import { createSurat, getSuratList } from '@/modules/surat-disposisi/services/surat.server'

export const GET = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const query = Object.fromEntries([...request.nextUrl.searchParams].filter(([, v]) => v !== ''))
  const parsed = suratQuerySchema.safeParse(query)
  if (!parsed.success) throw new ApiError(400, 'INVALID_QUERY', parsed.error.issues[0]?.message ?? 'Parameter tidak valid.')
  return ok(await getSuratList(parsed.data))
})

export const POST = withApi(async (request: NextRequest) => {
  const user = await requireApiUser()
  const input = await parseJsonBody(request, createSuratSchema)
  return ok(await createSurat(input, user.id), 201)
})
