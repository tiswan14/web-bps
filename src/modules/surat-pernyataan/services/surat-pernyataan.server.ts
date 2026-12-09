import { Prisma } from '@/generated/prisma/client'
import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { suratPernyataanSchema } from '@/modules/surat-pernyataan/schemas/surat-pernyataan.schema'
import { z } from 'zod'
import type { SuratPernyataanFilters } from '@/modules/surat-pernyataan/types/surat-pernyataan.type'

export function parseTanggalSuratPernyataan(
  value: string,
  label = 'Tanggal',
) {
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

type CreateSuratPernyataanInput = z.infer<
  typeof suratPernyataanSchema
>

export async function getSuratPernyataanList(
  params: {
    search?: string
    page: number
    limit: number
  } & SuratPernyataanFilters,
) {
  const { search, page, limit, jenisPerjalanan, statusArsip, pegawaiId } =
    params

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
    ...(jenisPerjalanan && { jenisPerjalanan }),
    ...(pegawaiId && { pegawaiId }),
    ...(statusArsip === 'DIARSIPKAN' && { fileArsip: { isNot: null } }),
    ...(statusArsip === 'DRAFT' && { fileArsip: { is: null } }),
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
        fileArsip: {
          select: {
            id: true,
            namaFile: true,
            mimeType: true,
            ukuran: true,
            uploadedAt: true,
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
    keterangan: item.keterangan,
    fileArsip: item.fileArsip
      ? {
        id: item.fileArsip.id,
        namaFile: item.fileArsip.namaFile,
        mimeType: item.fileArsip.mimeType,
        ukuran: Number(item.fileArsip.ukuran),
        uploadedAt: item.fileArsip.uploadedAt,
      }
      : null,
  }))

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  }
}

export async function createSuratPernyataan(
  data: CreateSuratPernyataanInput,
) {
  const pegawai = await prisma.pegawai.findFirst({
    where: {
      id: data.pegawaiId,
      aktif: true,
    },
    select: {
      id: true,
    },
  })

  if (!pegawai) {
    throw new ApiError(
      404,
      'EMPLOYEE_NOT_FOUND',
      'Pegawai tidak ditemukan atau sudah tidak aktif.',
    )
  }

  return prisma.suratPernyataan.create({
    data: {
      pegawaiId: pegawai.id,
      nomorSurat: data.nomorSurat,
      jenisPerjalanan: data.jenisPerjalanan,
      keterangan: data.keterangan,
      tanggalPelaksanaan: parseTanggalSuratPernyataan(
        data.tanggalPelaksanaan,
        'Tanggal pelaksanaan',
      ),
      tanggalSurat: parseTanggalSuratPernyataan(
        data.tanggalSurat,
        'Tanggal surat',
      ),
    },
    include: {
      pegawai: {
        select: {
          nama: true,
          jabatan: true,
          nipBaru: true,
        },
      },
    },
  })
}

export async function updateSuratPernyataan(
  id: string,
  data: CreateSuratPernyataanInput,
) {
  const existing = await prisma.suratPernyataan.findUnique({
    where: { id },
    select: { id: true },
  })

  if (!existing) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Surat pernyataan tidak ditemukan.',
    )
  }

  const pegawai = await prisma.pegawai.findFirst({
    where: {
      id: data.pegawaiId,
      aktif: true,
    },
    select: {
      id: true,
    },
  })

  if (!pegawai) {
    throw new ApiError(
      404,
      'EMPLOYEE_NOT_FOUND',
      'Pegawai tidak ditemukan atau sudah tidak aktif.',
    )
  }

  return prisma.suratPernyataan.update({
    where: { id },
    data: {
      pegawaiId: pegawai.id,
      nomorSurat: data.nomorSurat,
      jenisPerjalanan: data.jenisPerjalanan,
      keterangan: data.keterangan,
      tanggalPelaksanaan: parseTanggalSuratPernyataan(
        data.tanggalPelaksanaan,
        'Tanggal pelaksanaan',
      ),
      tanggalSurat: parseTanggalSuratPernyataan(
        data.tanggalSurat,
        'Tanggal surat',
      ),
    },
    include: {
      pegawai: {
        select: {
          id: true,
          nama: true,
          jabatan: true,
          nipBaru: true,
        },
      },
    },
  })
}