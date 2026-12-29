import { NextRequest, NextResponse } from 'next/server'
import {
  getStreamArsipSuratPengantar,
  hapusArsipSuratPengantar,
  uploadArsipSuratPengantar,
} from '@/modules/surat-pengantar/services/surat-pengantar-arsip.server'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const arsip = await getStreamArsipSuratPengantar(id)
    const disposition =
      request.nextUrl.searchParams.get('download') === '1'
        ? 'attachment'
        : 'inline'

    return new NextResponse(arsip.stream, {
      headers: {
        'Content-Type': arsip.contentType,
        'Content-Disposition': `${disposition}; filename*=UTF-8''${encodeURIComponent(arsip.fileName)}`,
      },
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : 'Gagal memuat file arsip.',
      },
      { status: 404 }
    )
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const formData = await request.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: 'File arsip tidak valid.' },
        { status: 400 }
      )
    }

    const arsip = await uploadArsipSuratPengantar(id, file)
    return NextResponse.json({ success: true, data: arsip }, { status: 201 })
  } catch (error) {
    console.error('Upload arsip Surat Pengantar gagal:', error)
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Gagal mengunggah file arsip.',
      },
      { status: 400 }
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const result = await hapusArsipSuratPengantar(id)
    return NextResponse.json({ success: true, ...result })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : 'Gagal menghapus arsip.',
      },
      { status: 400 }
    )
  }
}
