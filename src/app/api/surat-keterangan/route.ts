import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  createSuratKeterangan,
  listSuratKeterangan,
} from '@/modules/surat-keterangan/services/surat-keterangan.server'

export async function GET() {
  try {
    const [data, arsipList] = await Promise.all([
      listSuratKeterangan(),
      prisma.suratKeteranganArsip.findMany(),
    ])

    const arsipMap = new Map(
      arsipList.map((a) => [
        a.suratKeteranganId,
        {
          id: a.id,
          pathname: a.pathname,
          namaFile: a.namaFile,
          mimeType: a.mimeType,
          ukuran: Number(a.ukuran),
          uploadedAt: a.uploadedAt,
        },
      ])
    )

    const merged = data.map((item) => {
      const arsip = arsipMap.get(item.id) ?? null
      return {
        ...item,
        arsipPathname: arsip?.pathname ?? null,
        arsipFileName: arsip?.namaFile ?? null,
        arsip,
      }
    })

    return NextResponse.json(merged)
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
