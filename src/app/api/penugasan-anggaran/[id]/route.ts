import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { hasPermission } from '@/lib/auth/permissions'

import { updatePengelolaAnggaranSchema } from '@/modules/penugasan-anggaran/schemas/penugasan-anggaran.schema'

type RouteContext = {
  params: Promise<{
    id: string
  }>
}

type AuthResult =
  | { authorized: true; response: null }
  | { authorized: false; response: NextResponse }

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { success: false, message },
    { status },
  )
}

function isPrismaError(
  error: unknown,
  code: string,
): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === code
  )
}

async function authorize(): Promise<AuthResult> {
  const user = await getCurrentUser()

  if (!user) {
    return {
      authorized: false,
      response: jsonError('Unauthenticated', 401),
    }
  }

  if (!hasPermission(user.role, 'pegawai.manage')) {
    return {
      authorized: false,
      response: jsonError('Forbidden', 403),
    }
  }

  return {
    authorized: true,
    response: null,
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const auth = await authorize()

    if (!auth.authorized) {
      return auth.response
    }

    const { id } = await params

    if (!id) {
      return jsonError('ID pengelola tidak valid', 400)
    }

    let body: unknown

    try {
      body = await request.json()
    } catch {
      return jsonError('Body request tidak valid', 400)
    }

    const validation =
      updatePengelolaAnggaranSchema.safeParse(body)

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

    const data = await prisma.pengelolaAnggaran.update({
      where: { id },
      data: validation.data,
      select: {
        id: true,
        kode: true,
        nama: true,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Pengelola anggaran berhasil diperbarui',
      data,
    })
  } catch (error) {
    if (isPrismaError(error, 'P2002')) {
      return jsonError(
        'Kode pengelola anggaran sudah digunakan',
        409,
      )
    }

    if (isPrismaError(error, 'P2025')) {
      return jsonError(
        'Pengelola anggaran tidak ditemukan',
        404,
      )
    }

    console.error('[PATCH_PENUGASAN_ANGGARAN]', error)

    return jsonError(
      'Gagal memperbarui pengelola anggaran',
      500,
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const auth = await authorize()

    if (!auth.authorized) {
      return auth.response
    }

    const { id } = await params

    if (!id) {
      return jsonError('ID pengelola tidak valid', 400)
    }

    const pengelola = await prisma.pengelolaAnggaran.findUnique({
      where: { id },
      select: {
        id: true,
        _count: {
          select: {
            pegawai: true,
          },
        },
      },
    })

    if (!pengelola) {
      return jsonError(
        'Pengelola anggaran tidak ditemukan',
        404,
      )
    }

    if (pengelola._count.pegawai > 0) {
      return jsonError(
        'Pengelola masih memiliki pegawai yang ditugaskan. Lepaskan seluruh penugasan terlebih dahulu',
        409,
      )
    }

    await prisma.pengelolaAnggaran.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Pengelola anggaran berhasil dihapus',
    })
  } catch (error) {
    if (isPrismaError(error, 'P2025')) {
      return jsonError(
        'Pengelola anggaran tidak ditemukan',
        404,
      )
    }

    if (isPrismaError(error, 'P2003')) {
      return jsonError(
        'Pengelola anggaran masih memiliki relasi data',
        409,
      )
    }

    console.error('[DELETE_PENUGASAN_ANGGARAN]', error)

    return jsonError(
      'Gagal menghapus pengelola anggaran',
      500,
    )
  }
}