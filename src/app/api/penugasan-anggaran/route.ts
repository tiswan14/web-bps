import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { hasPermission } from '@/lib/auth/permissions'

import { pengelolaAnggaranSchema } from '@/modules/penugasan-anggaran/schemas/penugasan-anggaran.schema'

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { success: false, message },
    { status },
  )
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return jsonError('Unauthenticated', 401)
    }

    if (!hasPermission(user.role, 'pegawai.manage')) {
      return jsonError('Forbidden', 403)
    }

    const q = request.nextUrl.searchParams
      .get('q')
      ?.trim()
      .slice(0, 100)

    const pengelolaList = await prisma.pengelolaAnggaran.findMany({
      where: q
        ? {
            OR: [
              { kode: { contains: q, mode: 'insensitive' } },
              { nama: { contains: q, mode: 'insensitive' } },
            ],
          }
        : undefined,
      select: {
        id: true,
        kode: true,
        nama: true,
      },
      orderBy: { kode: 'asc' },
    })

    const pegawaiList = await prisma.pegawai.findMany({
      where: {
        pengelolaAnggaranId: {
          in: pengelolaList.map((item) => item.id),
        },
      },
      select: {
        id: true,
        nama: true,
        nipBaru: true,
        jabatan: true,
        pengelolaAnggaranId: true,
      },
      orderBy: { nama: 'asc' },
    })

    const data = pengelolaList.map((pengelola) => ({
      ...pengelola,
      pegawai: pegawaiList
        .filter(
          (pegawai) =>
            pegawai.pengelolaAnggaranId === pengelola.id,
        )
        .map(({ pengelolaAnggaranId, ...pegawai }) => {
          void pengelolaAnggaranId
          return pegawai
        }),
    }))

    return NextResponse.json({
      success: true,
      message: 'OK',
      data,
    })
  } catch (error) {
    console.error('[GET_PENUGASAN_ANGGARAN]', error)

    return jsonError(
      'Gagal memuat data pengelola anggaran',
      500,
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return jsonError('Unauthenticated', 401)
    }

    if (!hasPermission(user.role, 'pegawai.manage')) {
      return jsonError('Forbidden', 403)
    }

    let body: unknown

    try {
      body = await request.json()
    } catch {
      return jsonError('Body request tidak valid', 400)
    }

    const validation = pengelolaAnggaranSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Validasi data gagal',
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      )
    }

    const data = await prisma.pengelolaAnggaran.create({
      data: validation.data,
      select: {
        id: true,
        kode: true,
        nama: true,
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Pengelola anggaran berhasil ditambahkan',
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
      return jsonError(
        'Kode pengelola anggaran sudah digunakan',
        409,
      )
    }

    console.error('[POST_PENUGASAN_ANGGARAN]', error)

    return jsonError(
      'Gagal menambahkan pengelola anggaran',
      500,
    )
  }
}
