import { NextResponse } from 'next/server'
import { generateSuratKeteranganDocument } from '@/modules/surat-keterangan/services/surat-keterangan-document.server'
import type { SuratKeterangan } from '@/modules/surat-keterangan/types'

export async function POST(req: Request) {
  try {
    const data = (await req.json()) as SuratKeterangan
    const buffer = await generateSuratKeteranganDocument(data)
    const safeNomor = data.nomorSurat.replace(/[/\\?%*:|"<>]/g, '-')

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="Surat-Keterangan-${safeNomor}.docx"`,
      },
    })
  } catch (error) {
    console.error('Export Surat Keterangan error:', error)
    return NextResponse.json(
      { message: 'Gagal membuat dokumen Surat Keterangan.' },
      { status: 500 },
    )
  }
}
