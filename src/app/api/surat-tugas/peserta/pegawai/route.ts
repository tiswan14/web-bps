import { NextRequest } from 'next/server'

import { ApiError, ok, withApi } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { authorizeSuratTugas } from '@/modules/surat-tugas/services/surat-tugas.server'

export const GET = withApi(async (request: NextRequest) => {
  await authorizeSuratTugas(['surat.create', 'surat.update'])

  const params = request.nextUrl.searchParams
  const search = params.get('search')?.trim() ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const limit = Math.min(50, Math.max(1, Number(params.get('limit')) || 20))

  const where = {
    aktif: true,
    ...(search && {
      OR: [
        { nama: { contains: search, mode: 'insensitive' as const } },
        { nipBaru: { contains: search, mode: 'insensitive' as const } },
        { nipLama: { contains: search, mode: 'insensitive' as const } },
      ],
    }),
  }

  const [data, total] = await prisma.$transaction([
    prisma.pegawai.findMany({
      where,
      select: {
        id: true,
        nama: true,
        nipBaru: true,
        jabatan: true,
      },
      orderBy: {
        nama: 'asc',
      },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.pegawai.count({ where }),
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
