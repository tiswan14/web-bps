import { NextResponse } from 'next/server'
import {
  createSuratPengantar,
  getAllSuratPengantar,
} from '@/modules/surat-pengantar/services/surat-pengantar.server'
import type { SuratPengantar } from '@/modules/surat-pengantar/types'

export async function GET() {
  try {
    const data = await getAllSuratPengantar()
    return NextResponse.json(data)
  } catch (error) {
    console.error('GET /api/surat-pengantar error:', error)
    return NextResponse.json(
      { error: 'Gagal memuat data Surat Pengantar' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Omit<SuratPengantar, 'id'>
    const created = await createSuratPengantar(body)
    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    console.error('POST /api/surat-pengantar error:', error)
    return NextResponse.json(
      { error: 'Gagal menambahkan Surat Pengantar' },
      { status: 500 }
    )
  }
}
