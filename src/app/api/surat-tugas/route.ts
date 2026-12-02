import { Prisma } from '@/generated/prisma/client'
import { NextRequest } from 'next/server'

import { ApiError, ok, withApi } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { suratTugasSchema } from '@/modules/surat-tugas/schemas/surat-tugas.schema'
import {
  authorizeSuratTugas,
  parseTanggal,
  resolvePeserta,
} from '@/modules/surat-tugas/services/surat-tugas.server'

export const GET = withApi(async (request: NextRequest) => {
  await authorizeSuratTugas(['surat.view'])

  const params = request.nextUrl.searchParams
  const page = Math.max(1, Number(params.get('page')) || 1)
  const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 10))
  const search = params.get('search')?.trim()
  const status = params.get('status')

  if (
    status &&
    !['DRAFT', 'DIARSIPKAN'].includes(status)
  ) {
    throw new ApiError(400, 'INVALID_STATUS', 'Filter status tidak valid.')
  }

  const where: Prisma.SuratTugasWhereInput = {
    ...(search && {
      OR: [
        {
          nomorSurat: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          tujuan: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          lokasiPelaksanaan: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ],
    }),
    ...(status && {
      status: status as Prisma.EnumStatusSuratTugasFilter['equals'],
    }),
  }

  const [data, total] = await prisma.$transaction([
    prisma.suratTugas.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        _count: {
          select: {
            peserta: true,
          },
        },
      },
    }),
    prisma.suratTugas.count({ where }),
  ])

  return ok({
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
})

export const POST = withApi(async (request: NextRequest) => {
  await authorizeSuratTugas(['surat.create'])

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

    return tx.suratTugas.create({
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
        lokasiPelaksanaan: data.lokasiPelaksanaan ?? '',
        namaPenandatangan: data.namaPenandatangan,
        jabatanPenandatangan: data.jabatanPenandatangan,
        peserta: {
          create: peserta,
        },
      },
      include: {
        peserta: {
          orderBy: [
            { jenisPeserta: 'asc' },
            { nama: 'asc' },
          ],
        },
      },
    })
  })

  return ok(suratTugas, 201)
})
