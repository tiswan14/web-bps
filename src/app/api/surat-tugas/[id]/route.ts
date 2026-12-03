import { NextRequest } from 'next/server'

import type { Prisma } from '@/generated/prisma/client'
import { ApiError, ok, withApi } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { suratTugasSchema } from '@/modules/surat-tugas/schemas/surat-tugas.schema'
import {
  arsipSelect,
  withArsipDto,
} from '@/modules/surat-tugas/services/surat-tugas-arsip.server'
import {
  authorizeSuratTugas,
  parseTanggal,
  resolvePeserta,
} from '@/modules/surat-tugas/services/surat-tugas.server'

type RouteContext = {
  params: Promise<{
    id: string
  }>
}

const suratTugasInclude = {
  peserta: {
    orderBy: [
      { jenisPeserta: 'asc' },
      { nama: 'asc' },
    ],
  },
  fileArsip: {
    select: arsipSelect,
  },
} satisfies Prisma.SuratTugasInclude

async function findSuratTugas(id: string) {
  const suratTugas = await prisma.suratTugas.findUnique({
    where: { id },
    include: suratTugasInclude,
  })

  if (!suratTugas) {
    throw new ApiError(
      404,
      'SURAT_TUGAS_NOT_FOUND',
      'Surat tugas tidak ditemukan.',
    )
  }

  return suratTugas
}

function ensureDraft(status: string) {
  if (status !== 'DRAFT') {
    throw new ApiError(
      409,
      'SURAT_TUGAS_LOCKED',
      'Hanya surat tugas berstatus draft yang dapat diubah atau dihapus.',
    )
  }
}

export const GET = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await authorizeSuratTugas(['surat.view'])

  const { id } = await context.params
  const suratTugas = await findSuratTugas(id)

  return ok(withArsipDto(suratTugas))
})

export const PATCH = withApi(async (
  request: NextRequest,
  context: RouteContext,
) => {
  await authorizeSuratTugas(['surat.update'])

  const { id } = await context.params
  const existing = await findSuratTugas(id)

  ensureDraft(existing.status)

  const body: unknown = await request.json()
  const validation = suratTugasSchema.safeParse(body)

  if (!validation.success) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      validation.error.issues[0]?.message ?? 'Data surat tugas tidak valid.',
    )
  }

  const data = validation.data

  const suratTugas = await prisma.$transaction(async (tx) => {
    const peserta = await resolvePeserta(tx, data.peserta)

    await tx.suratTugas.update({
      where: { id },
      data: {
        nomorSurat: data.nomorSurat,
        tanggalSurat: parseTanggal(data.tanggalSurat, 'Tanggal surat'),
        menimbang: data.menimbang,
        mengingat: data.mengingat,
        tujuan: data.tujuan,
        tanggalPelaksanaan: parseTanggal(
          data.tanggalPelaksanaan,
          'Tanggal pelaksanaan',
        ),
        lokasiPelaksanaan: data.lokasiPelaksanaan,
        namaPenandatangan: data.namaPenandatangan,
        jabatanPenandatangan: data.jabatanPenandatangan,
      },
    })

    await tx.suratTugasPeserta.deleteMany({
      where: {
        suratTugasId: id,
      },
    })

    await tx.suratTugasPeserta.createMany({
      data: peserta.map((item) => ({
        ...item,
        suratTugasId: id,
      })),
    })

    return tx.suratTugas.findUniqueOrThrow({
      where: { id },
      include: suratTugasInclude,
    })
  })

  return ok(withArsipDto(suratTugas))
})

export const DELETE = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await authorizeSuratTugas(['surat.delete'])

  const { id } = await context.params
  const existing = await findSuratTugas(id)

  ensureDraft(existing.status)

  await prisma.suratTugas.delete({
    where: { id },
  })

  return ok({
    id,
    message: 'Surat tugas berhasil dihapus.',
  })
})
