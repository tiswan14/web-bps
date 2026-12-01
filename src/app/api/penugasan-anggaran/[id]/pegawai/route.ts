import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { hasPermission } from '@/lib/auth/permissions'

type RouteContext = {
  params: Promise<{ id: string }>
}

const pegawaiSelect = {
  id: true,
  nama: true,
  nipBaru: true,
  jabatan: true,
  golongan: true,
  pengelolaAnggaran: {
    select: { id: true, kode: true, nama: true },
  },
} as const

function fail(message: string, status: number) {
  return NextResponse.json({ success: false, message }, { status })
}

async function authorize() {
  const user = await getCurrentUser()
  if (!user) return fail('Unauthenticated', 401)
  if (!hasPermission(user.role, 'pegawai.manage')) return fail('Forbidden', 403)
  return null
}

async function readPegawaiId(request: NextRequest): Promise<string | null> {
  try {
    const body: { pegawaiId?: unknown } = await request.json()
    const value =
      typeof body.pegawaiId === 'string' ? body.pegawaiId.trim() : ''
    return value || null
  } catch {
    return null
  }
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  try {
    const denied = await authorize()
    if (denied) return denied

    const { id } = await params
    const pegawaiId = await readPegawaiId(request)
    if (!pegawaiId) return fail('Pegawai wajib dipilih', 400)

    const pengelola = await prisma.pengelolaAnggaran.findUnique({
      where: { id },
      select: { id: true },
    })
    if (!pengelola) return fail('Pengelola anggaran tidak ditemukan', 404)

    const pegawai = await prisma.pegawai.findUnique({
      where: { id: pegawaiId },
      select: { pengelolaAnggaranId: true },
    })
    if (!pegawai) return fail('Pegawai tidak ditemukan', 404)

    if (pegawai.pengelolaAnggaranId === id) {
      return fail('Pegawai sudah ditugaskan pada pengelola anggaran ini', 409)
    }
    if (pegawai.pengelolaAnggaranId) {
      return fail('Pegawai sudah memiliki penugasan pengelola anggaran lain', 409)
    }

    const result = await prisma.pegawai.updateMany({
      where: { id: pegawaiId, pengelolaAnggaranId: null },
      data: { pengelolaAnggaranId: id },
    })
    if (result.count === 0) {
      return fail('Pegawai sudah memiliki penugasan pengelola anggaran lain', 409)
    }

    const data = await prisma.pegawai.findUnique({
      where: { id: pegawaiId },
      select: pegawaiSelect,
    })

    return NextResponse.json({
      success: true,
      message: 'Pegawai berhasil ditugaskan',
      data,
    })
  } catch (error) {
    console.error('[POST_PENUGASAN_ANGGARAN_PEGAWAI]', error)
    return fail('Gagal menugaskan pegawai', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const denied = await authorize()
    if (denied) return denied

    const { id } = await params
    const pegawaiId = await readPegawaiId(request)
    if (!pegawaiId) return fail('Pegawai wajib dipilih', 400)

    const result = await prisma.pegawai.updateMany({
      where: { id: pegawaiId, pengelolaAnggaranId: id },
      data: { pengelolaAnggaranId: null },
    })
    if (result.count === 0) {
      return fail('Pegawai tidak ditugaskan pada pengelola anggaran ini', 404)
    }

    return NextResponse.json({
      success: true,
      message: 'Penugasan pegawai berhasil dibatalkan',
    })
  } catch (error) {
    console.error('[DELETE_PENUGASAN_ANGGARAN_PEGAWAI]', error)
    return fail('Gagal membatalkan penugasan', 500)
  }
}
