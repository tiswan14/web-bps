import { NextRequest } from 'next/server'
import { ApiError, ok, withApi, requireApiUser } from '@/lib/api'
import { suratUndanganSchema } from '@/modules/surat-undangan/schemas/surat-undangan.schema'
import {
  createSuratUndangan,
  getSuratUndanganList,
} from '@/modules/surat-undangan/services/surat-undangan.server'

export const GET = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const jenis = request.nextUrl.searchParams.get('jenis')
  return ok(
    await getSuratUndanganList(
      jenis === 'INTERNAL' || jenis === 'EKSTERNAL' ? jenis : undefined,
    ),
  )
})

export const POST = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const validation = suratUndanganSchema.safeParse(await request.json())

  if (!validation.success) {
    throw new ApiError(400, 'VALIDATION_ERROR', validation.error.issues[0]?.message ?? 'Data tidak valid.')
  }

  return ok(await createSuratUndangan(validation.data), 201)
})
