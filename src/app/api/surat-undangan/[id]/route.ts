import { NextRequest } from 'next/server'
import { ApiError, ok, withApi, requireApiUser } from '@/lib/api'
import { suratUndanganUpdateSchema } from '@/modules/surat-undangan/schemas/surat-undangan.schema'
import {
  deleteSuratUndangan,
  updateSuratUndangan,
} from '@/modules/surat-undangan/services/surat-undangan.server'

export const DELETE = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const id = request.nextUrl.pathname.split('/').pop()!
  return ok(await deleteSuratUndangan(id))
})

export const PATCH = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const id = request.nextUrl.pathname.split('/').pop()!

  const parsed = suratUndanganUpdateSchema.safeParse(await request.json())
  if (!parsed.success) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Data tidak valid.',
    )
  }

  return ok(await updateSuratUndangan(id, parsed.data))
})
