import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { hasPermission } from '@/lib/auth/permissions'

import { mitraSchema } from '@/modules/mitra/schemas/mitra.schema'

function jsonError(message: string, status: number, errors?: unknown) {
  return NextResponse.json(
    {
      success: false,
      message,
      ...(errors ? { errors } : {}),
    },
    { status },
  )
}

async function authorize() {
  const user = await getCurrentUser()

  if (!user) {
    return {
      authorized: false as const,
      response: jsonError('Silakan login terlebih dahulu', 401),
    }
  }

  if (!hasPermission(user.role, 'pegawai.manage')) {
    return {
      authorized: false as const,
      response: jsonError('Anda tidak memiliki akses', 403),
    }
  }

  return {
    authorized: true as const,
    user,
  }
}

export async function GET(request: NextRequest) {
  const auth = await authorize()

  if (!auth.authorized) return auth.response

  try {
    const searchParams = request.nextUrl.searchParams
    const q = searchParams.get('q')?.trim()
    const kecamatan = searchParams.get('kecamatan')?.trim()

    const data = await prisma.mitra.findMany({
      where: {
        ...(q
          ? {
              OR: [
                { nik: { contains: q } },
                { nama: { contains: q, mode: 'insensitive' } },
                { pekerjaan: { contains: q, mode: 'insensitive' } },
                { alamat: { contains: q, mode: 'insensitive' } },
                { bank: { contains: q, mode: 'insensitive' } },
                { rekening: { contains: q } },
                { kecamatan: { contains: q, mode: 'insensitive' } },
                { noHp: { contains: q } },
              ],
            }
          : {}),
        ...(kecamatan
          ? {
              kecamatan: {
                equals: kecamatan,
                mode: 'insensitive',
              },
            }
          : {}),
      },
      orderBy: {
        nama: 'asc',
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Data mitra berhasil diambil',
      data,
    })
  } catch (error) {
    console.error('[GET_MITRA]', error)

    return jsonError('Gagal mengambil data mitra', 500)
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorize()

  if (!auth.authorized) return auth.response

  try {
    const body: unknown = await request.json()
    const validation = mitraSchema.safeParse(body)

    if (!validation.success) {
      return jsonError(
        'Validasi data mitra gagal',
        400,
        validation.error.flatten().fieldErrors,
      )
    }

    const data = await prisma.mitra.create({
      data: validation.data,
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Mitra berhasil ditambahkan',
        data,
      },
      { status: 201 },
    )
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      return jsonError('NIK sudah terdaftar', 409)
    }

    console.error('[POST_MITRA]', error)

    return jsonError('Gagal menambahkan mitra', 500)
  }
}
