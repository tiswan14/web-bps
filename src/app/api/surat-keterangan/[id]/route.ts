import { NextResponse } from 'next/server'
import {
  deleteSuratKeterangan,
  updateSuratKeterangan,
} from '@/modules/surat-keterangan/services/surat-keterangan.server'

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const body = await req.json()
    const updated = await updateSuratKeterangan(id, body)
    return NextResponse.json(updated)
  } catch (error) {
    console.error('PUT /api/surat-keterangan/[id] error:', error)
    return NextResponse.json(
      { message: 'Gagal memperbarui surat keterangan.' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    await deleteSuratKeterangan(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/surat-keterangan/[id] error:', error)
    return NextResponse.json(
      { message: 'Gagal menghapus surat keterangan.' },
      { status: 500 }
    )
  }
}
