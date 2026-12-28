import { NextResponse } from 'next/server'
import {
  createSuratKeterangan,
  listSuratKeterangan,
} from '@/modules/surat-keterangan/services/surat-keterangan.server'

export async function GET() {
  try {
    const data = await listSuratKeterangan()
    return NextResponse.json(data)
  } catch (error) {
    console.error('GET /api/surat-keterangan error:', error)
    return NextResponse.json(
      { message: 'Gagal memuat data surat keterangan.' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const created = await createSuratKeterangan(body)
    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    console.error('POST /api/surat-keterangan error:', error)
    return NextResponse.json(
      { message: 'Gagal menyimpan surat keterangan. Pastikan nomor surat belum digunakan.' },
      { status: 500 }
    )
  }
}
