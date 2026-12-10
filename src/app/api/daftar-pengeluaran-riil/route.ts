import type { NextRequest } from 'next/server'

import { ApiError, ok, requireApiUser, withApi } from '@/lib/api'
import { parseJsonBody } from '@/lib/api-request'
import {
  daftarPengeluaranRiilQuerySchema,
  daftarPengeluaranRiilSchema,
} from '@/modules/daftar-pengeluaran-riil/schemas/daftar-pengeluaran-riil.schema'
import {
  createDaftarPengeluaranRiil,
  getDaftarPengeluaranRiilList,
} from '@/modules/daftar-pengeluaran-riil/services/daftar-pengeluaran-riil.server'

export const GET = withApi(async (request: NextRequest) => {
  await requireApiUser()

  const query = Object.fromEntries(
    [...request.nextUrl.searchParams].filter(([, value]) => value !== ''),
  )

  const result = daftarPengeluaranRiilQuerySchema.safeParse(query)

  if (!result.success) {
    throw new ApiError(
      400,
      'INVALID_QUERY',
      result.error.issues[0]?.message ?? 'Parameter tidak valid.',
    )
  }

  return ok(await getDaftarPengeluaranRiilList(result.data))
})

export const POST = withApi(async (request: NextRequest) => {
  await requireApiUser()

  const input = await parseJsonBody(request, daftarPengeluaranRiilSchema)

  return ok(await createDaftarPengeluaranRiil(input), 201)
})
