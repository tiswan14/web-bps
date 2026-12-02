import { Prisma } from '@/generated/prisma/client'
import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'

export function parseTanggalSuratPernyataan(value: string, label = 'Tanggal') {
  const date = new Date(`${value}T00:00:00.000Z`)

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new ApiError(
      400,
      'INVALID_DATE',
      `${label} tidak valid.`, 
    )
  }

  return date
}

export async function getSuratPernyataanList(params: {
  search?: string
  page: number
  limit: number
}) {
  const { search, page, limit } = params

  const where: Prisma.SuratPernyataanWhereInput = {
    ...(search && {
      OR: [
        {
          pegawai: {
            is: {
              OR: [
                {
                  nama: {
                    contains: search,
                    mode: 'insensitive',
                  },
                },
                {
                  nipBaru: {
                    contains: search,
                    mode: 'insensitive',
                  },
                },
              ],
            },
          },
        },
        {
          nomorSurat: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ],
    }),
  }

  const [suratPernyataan, total] = await prisma.$transaction([
    prisma.suratPernyataan.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: [
        { tanggalPelaksanaan: 'desc' },
        { createdAt: 'desc' },
      ],
      include: {
        pegawai: {
          select: {
            nama: true,
            nipBaru: true,
          },
        },
      },
    }),
    prisma.suratPernyataan.count({ where }),
  ])

  const data = suratPernyataan.map((item) => ({
    id: item.id,
    pegawaiId: item.pegawaiId,
    nama: item.pegawai.nama,
    nip: item.pegawai.nipBaru,
    nomorSurat: item.nomorSurat,
    tanggalPelaksanaan: item.tanggalPelaksanaan,
    jenisPerjalanan: item.jenisPerjalanan,
    tanggalSurat: item.tanggalSurat,
  }))

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  }
}
