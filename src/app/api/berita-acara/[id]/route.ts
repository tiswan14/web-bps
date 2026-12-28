import { NextRequest } from 'next/server'

import { ApiError, ok, withApi, requireApiUser } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { beritaAcaraBmnUpdateSchema, beritaAcaraUpdateSchema } from '@/modules/berita-acara/schemas/berita-acara.schema'
import { deleteBeritaAcara, updateBeritaAcara } from '@/modules/berita-acara/services/berita-acara.server'

type Ctx = { params: Promise<{ id: string }> }

export const PATCH = withApi(async (request: NextRequest, { params }: Ctx) => {
  await requireApiUser()
  const { id } = await params
  const surat = await prisma.beritaAcara.findUnique({ where: { id }, select: { jenis: true } })
  const schema = surat?.jenis === 'BMN' ? beritaAcaraBmnUpdateSchema : beritaAcaraUpdateSchema
  const hasil = schema.safeParse(await request.json())
  if (!hasil.success) {
    throw new ApiError(400, 'VALIDATION_ERROR', hasil.error.issues[0]?.message ?? 'Data tidak valid.')
  }
  return ok(await updateBeritaAcara(id, hasil.data))
})

export const DELETE = withApi(async (_request: NextRequest, { params }: Ctx) => {
  await requireApiUser()
  return ok(await deleteBeritaAcara((await params).id))
})
