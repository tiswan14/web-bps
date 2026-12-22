import { NextRequest } from 'next/server'

import { ApiError, ok, withApi, requireApiUser } from '@/lib/api'
import { beritaAcaraUpdateSchema } from '@/modules/berita-acara/schemas/berita-acara.schema'
import { deleteBeritaAcara, updateBeritaAcara } from '@/modules/berita-acara/services/berita-acara.server'

type Ctx = { params: Promise<{ id: string }> }

export const PATCH = withApi(async (request: NextRequest, { params }: Ctx) => {
  await requireApiUser()
  const hasil = beritaAcaraUpdateSchema.safeParse(await request.json())
  if (!hasil.success) {
    throw new ApiError(400, 'VALIDATION_ERROR', hasil.error.issues[0]?.message ?? 'Data tidak valid.')
  }
  return ok(await updateBeritaAcara((await params).id, hasil.data))
})

export const DELETE = withApi(async (_request: NextRequest, { params }: Ctx) => {
  await requireApiUser()
  return ok(await deleteBeritaAcara((await params).id))
})
