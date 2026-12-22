import { NextRequest } from 'next/server'

import { ApiError, ok, withApi, requireApiUser } from '@/lib/api'
import { beritaAcaraSchema } from '@/modules/berita-acara/schemas/berita-acara.schema'
import { createBeritaAcara, getBeritaAcaraList } from '@/modules/berita-acara/services/berita-acara.server'

export const GET = withApi(async () => {
  await requireApiUser()
  return ok(await getBeritaAcaraList())
})

export const POST = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const hasil = beritaAcaraSchema.safeParse(await request.json())
  if (!hasil.success) {
    throw new ApiError(400, 'VALIDATION_ERROR', hasil.error.issues[0]?.message ?? 'Data tidak valid.')
  }
  return ok(await createBeritaAcara(hasil.data), 201)
})
