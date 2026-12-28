import { NextResponse } from 'next/server'
import { generateSuratPengantarDocument } from '@/modules/surat-pengantar/services/surat-pengantar-document.server'
import type { SuratPengantar } from '@/modules/surat-pengantar/types'

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as SuratPengantar
    const buffer = await generateSuratPengantarDocument(body)
    const safeNomor = (body.nomorSurat || 'surat-pengantar').replace(
      /[/\\?%*:|"<>]/g,
      '-'
    )

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="Surat-Pengantar-${safeNomor}.docx"`,
      },
    })
  } catch (error) {
    console.error('POST /api/surat-pengantar/export error:', error)
    return NextResponse.json(
      { error: 'Gagal membuat dokumen Surat Pengantar' },
      { status: 500 }
    )
  }
}
