import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { hasPermission } from '@/lib/auth/permissions'

import { mitraSchema } from '@/modules/mitra/schemas/mitra.schema'

type RouteContext = {
  params: Promise<{ id: string }>
}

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

export async function GET(
  _request: NextRequest,
  context: RouteContext,
) {
  const auth = await authorize()

  if (!auth.authorized) return auth.response

  try {
    const { id } = await context.params

    const data = await prisma.mitra.findUnique({
      where: { id },
    })

    if (!data) {
      return jsonError('Data mitra tidak ditemukan', 404)
    }

    return NextResponse.json({
      success: true,
      message: 'Detail mitra berhasil diambil',
      data,
    })
  } catch (error) {
    console.error('[GET_MITRA_BY_ID]', error)

    return jsonError('Gagal mengambil detail mitra', 500)
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  const auth = await authorize()

  if (!auth.authorized) return auth.response

  try {
    const { id } = await context.params
    const body: unknown = await request.json()

    const validation = mitraSchema
      .partial()
      .safeParse(body)

    if (!validation.success) {
      return jsonError(
        'Validasi data mitra gagal',
        400,
        validation.error.flatten().fieldErrors,
      )
    }

    if (Object.keys(validation.data).length === 0) {
      return jsonError(
        'Minimal satu data harus diperbarui',
        400,
      )
    }

    const data = await prisma.mitra.update({
      where: { id },
      data: validation.data,
    })

    return NextResponse.json({
      success: true,
      message: 'Data mitra berhasil diperbarui',
      data,
    })
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error
    ) {
      if (error.code === 'P2002') {
        return jsonError('NIK sudah digunakan oleh mitra lain', 409)
      }

      if (error.code === 'P2025') {
        return jsonError('Data mitra tidak ditemukan', 404)
      }
    }

    console.error('[PATCH_MITRA]', error)

    return jsonError('Gagal memperbarui data mitra', 500)
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext,
) {
  const auth = await authorize()

  if (!auth.authorized) return auth.response

  try {
    const { id } = await context.params

    await prisma.mitra.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Data mitra berhasil dihapus',
      data: null,
    })
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2025'
    ) {
      return jsonError('Data mitra tidak ditemukan', 404)
    }

    console.error('[DELETE_MITRA]', error)

    return jsonError('Gagal menghapus data mitra', 500)
  }
}
