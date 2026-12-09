import type { NextRequest } from 'next/server'

import { ok, requireApiUser, withApi } from '@/lib/api'
import { parseJsonBody } from '@/lib/api-request'
import { daftarPengeluaranRiilSchema } from '@/modules/daftar-pengeluaran-riil/schemas/daftar-pengeluaran-riil.schema'
import {
  deleteDaftarPengeluaranRiil,
  getDaftarPengeluaranRiilById,
  updateDaftarPengeluaranRiil,
} from '@/modules/daftar-pengeluaran-riil/services/daftar-pengeluaran-riil.server'

type RouteContext = {
  params: Promise<{ id: string }>
}

export const GET = withApi(
  async (_request: NextRequest, context: RouteContext) => {
    await requireApiUser()
    const { id } = await context.params

    return ok(await getDaftarPengeluaranRiilById(id))
  },
)

export const PATCH = withApi(
  async (request: NextRequest, context: RouteContext) => {
    await requireApiUser()
    const { id } = await context.params
    const input = await parseJsonBody(request, daftarPengeluaranRiilSchema)

    return ok(await updateDaftarPengeluaranRiil(id, input))
  },
)

export const DELETE = withApi(
  async (_request: NextRequest, context: RouteContext) => {
    await requireApiUser()
    const { id } = await context.params

    await deleteDaftarPengeluaranRiil(id)

    return ok({ id, message: 'Daftar pengeluaran riil berhasil dihapus.' })
  },
)
