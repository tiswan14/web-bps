import { NextResponse } from 'next/server'
import {
  deleteSuratPengantar,
  updateSuratPengantar,
} from '@/modules/surat-pengantar/services/surat-pengantar.server'
import type { SuratPengantar } from '@/modules/surat-pengantar/types'

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const body = (await req.json()) as Omit<SuratPengantar, 'id'>
    const updated = await updateSuratPengantar(id, body)
    return NextResponse.json(updated)
  } catch (error) {
    console.error('PUT /api/surat-pengantar/[id] error:', error)
    return NextResponse.json(
      { error: 'Gagal memperbarui Surat Pengantar' },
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
    await deleteSuratPengantar(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/surat-pengantar/[id] error:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus Surat Pengantar' },
      { status: 500 }
    )
  }
}
