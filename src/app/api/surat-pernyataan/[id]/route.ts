import { NextRequest } from 'next/server'

import { ApiError, ok, withApi, requireApiUser } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { del } from '@vercel/blob'
import { suratPernyataanSchema } from '@/modules/surat-pernyataan/schemas/surat-pernyataan.schema'
import { updateSuratPernyataan } from '@/modules/surat-pernyataan/services/surat-pernyataan.server'

type RouteContext = {
  params: Promise<{
    id: string
  }>
}

export const GET = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await requireApiUser()
  const { id } = await context.params

  const suratPernyataan = await prisma.suratPernyataan.findUnique({
    where: { id },
    include: {
      pegawai: {
        select: {
          id: true,
          nama: true,
          jabatan: true,
          nipBaru: true,
        },
      },
      fileArsip: true,
    },
  })

  if (!suratPernyataan) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Surat pernyataan tidak ditemukan.',
    )
  }

  return ok(suratPernyataan)
})

export const PATCH = withApi(async (
  request: NextRequest,
  context: RouteContext,
) => {
  await requireApiUser()
  const { id } = await context.params
  const body: unknown = await request.json()
  const validation = suratPernyataanSchema.safeParse(body)

  if (!validation.success) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      validation.error.issues[0]?.message ?? 'Data surat pernyataan tidak valid.',
    )
  }

  try {
    const suratPernyataan = await updateSuratPernyataan(
      id,
      validation.data,
    )

    return ok(suratPernyataan)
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

export const DELETE = withApi(async (
  _request: NextRequest,
  context: RouteContext,
) => {
  await requireApiUser()
  const { id } = await context.params

  const existing = await prisma.suratPernyataan.findUnique({
    where: { id },
    include: {
      fileArsip: {
        select: {
          id: true,
          pathname: true,
        },
      },
    },
  })

  if (!existing) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Surat pernyataan tidak ditemukan.',
    )
  }

  // Hapus file fisik dari Vercel Blob jika ada
  if (existing.fileArsip?.pathname) {
    await del(existing.fileArsip.pathname).catch((error: unknown) => {
      console.error('Gagal menghapus file Blob saat delete surat:', error)
    })
  }

  // Hapus data dari database secara transaksional
  await prisma.$transaction(async (tx) => {
    if (existing.fileArsip) {
      await tx.suratPernyataanArsip.delete({
        where: { id: existing.fileArsip.id },
      })
    }

    await tx.suratPernyataan.delete({
      where: { id },
    })
  })

  return ok({ id, message: 'Surat pernyataan dan arsip berhasil dihapus.' })
})
