import { NextRequest } from 'next/server'
import { ApiError, ok, withApi, requireApiUser } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { suratPernyataanSchema } from '@/modules/surat-pernyataan/schemas/surat-pernyataan.schema'
import {
  getSuratPernyataanList,
} from '@/modules/surat-pernyataan/services/surat-pernyataan.server'
const filterSchema = z.object({
  jenisPerjalanan: z.enum(['DALAM_KOTA', 'LUAR_KOTA']).optional(),
  statusArsip: z.enum(['DRAFT', 'DIARSIPKAN']).optional(),
  pegawaiId: z.string().trim().min(1).max(100).optional(),
})

export const GET = withApi(async (request: NextRequest) => {
  const params = request.nextUrl.searchParams

  const page = Math.max(1, Number(params.get('page')) || 1)
  const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 10))
  const search = params.get('search')?.trim()

  if (search && search.length > 100) {
    throw new ApiError(
      400,
      'INVALID_SEARCH',
      'Pencarian maksimal 100 karakter.',
    )
  }

  const filters = filterSchema.safeParse({
    jenisPerjalanan: params.get('jenisPerjalanan') || undefined,
    statusArsip: params.get('statusArsip') || undefined,
    pegawaiId: params.get('pegawaiId') || undefined,
  })

  if (!filters.success) {
    throw new ApiError(
      400,
      'INVALID_FILTER',
      'Parameter filter tidak valid.',
    )
  }

  const result = await getSuratPernyataanList({
    search,
    page,
    limit,
    ...filters.data,
  })

  return ok(result)
})

export const POST = withApi(async (request: NextRequest) => {
  await requireApiUser()
  const body: unknown = await request.json()
  const validation = suratPernyataanSchema.safeParse(body)

  if (!validation.success) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      validation.error.issues[0]?.message ?? 'Data surat pernyataan tidak valid.',
    )
  }

  const data = validation.data

  try {
    const result = await prisma.suratPernyataan.create({
      data: {
        nomorSurat: data.nomorSurat,
        pegawaiId: data.pegawaiId,
        jenisPerjalanan: data.jenisPerjalanan,
        tanggalPelaksanaan: new Date(data.tanggalPelaksanaan),
        tanggalSurat: new Date(data.tanggalSurat),
        keterangan: data.keterangan || null,
      },
      include: {
        pegawai: true,
        fileArsip: true,
      },
    })

    return ok(result, 201)
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      throw new ApiError(
        409,
        'DUPLICATE_LETTER_NUMBER',
        'Nomor Surat Pernyataan sudah digunakan.',
      )
    }

    throw error
  }
})
