import { NextRequest } from 'next/server'
import { ApiError, ok, withApi, requireApiUser } from '@/lib/api'
import { notaDinasSchema } from '@/modules/nota-dinas/schemas/nota-dinas.schema'
import { createNotaDinas, getNotaDinasList } from '@/modules/nota-dinas/services/nota-dinas.server'

export const GET = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const jenis = request.nextUrl.searchParams.get('jenis')
  return ok(await getNotaDinasList(jenis === 'MEMORANDUM' ? 'MEMORANDUM' : 'NOTA_DINAS'))
})

export const POST = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const parsed = notaDinasSchema.safeParse(await request.json())
  if (!parsed.success) {
    throw new ApiError(400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Data tidak valid.')
  }
  return ok(await createNotaDinas(parsed.data), 201)
})
