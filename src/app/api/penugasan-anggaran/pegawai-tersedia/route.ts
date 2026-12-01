import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { hasPermission } from '@/lib/auth/permissions'

export async function GET() {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Unauthenticated' },
        { status: 401 },
      )
    }

    if (!hasPermission(user.role, 'pegawai.manage')) {
      return NextResponse.json(
        { success: false, message: 'Forbidden' },
        { status: 403 },
      )
    }

    const data = await prisma.pegawai.findMany({
      where: { pengelolaAnggaranId: null },
      select: { id: true, nama: true, nipBaru: true, jabatan: true },
      orderBy: { nama: 'asc' },
    })

    return NextResponse.json({ success: true, message: 'OK', data })
  } catch (error) {
    console.error('[GET_PEGAWAI_TERSEDIA]', error)

    return NextResponse.json(
      { success: false, message: 'Gagal memuat data pegawai' },
      { status: 500 },
    )
  }
}
