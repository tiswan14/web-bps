import { NextRequest } from 'next/server'
import { Readable } from 'node:stream'
import { ApiError, ok, withApi, requireApiUser } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import {
  ensureGoogleDriveFolders,
  getGoogleDriveClient,
} from '@/lib/google/drive'
import { suratPernyataanSchema } from '@/modules/surat-pernyataan/schemas/surat-pernyataan.schema'
import { generateSuratPernyataanDocument } from '@/modules/surat-pernyataan/services/surat-pernyataan-document.server'
import {
  getSuratPernyataanList,
  parseTanggalSuratPernyataan,
} from '@/modules/surat-pernyataan/services/surat-pernyataan.server'

const DOCX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const GOOGLE_DOC_MIME_TYPE = 'application/vnd.google-apps.document'

export const GET = withApi(async (request: NextRequest) => {
  const params = request.nextUrl.searchParams

  const page = Math.max(1, Number(params.get('page')) || 1)
  const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 10))
  const search = params.get('search')?.trim()

  if (search && search.length > 100) {
    throw new ApiError(
      400,
      'INVALID_SEARCH',
      'Pencarian maksimal 100 karakter.',
    )
  }

  const result = await getSuratPernyataanList({
    search,
    page,
    limit,
  })

  return ok(result)
})

export const POST = withApi(async (request: NextRequest) => {
  const user = await requireApiUser()
  const body: unknown = await request.json()
  const validation = suratPernyataanSchema.safeParse(body)

  if (!validation.success) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      validation.error.issues[0]?.message ?? 'Data surat pernyataan tidak valid.',
    )
  }

  const data = validation.data

  try {
    const pegawai = await prisma.pegawai.findFirst({
      where: {
        id: data.pegawaiId,
        aktif: true,
      },
      select: {
        id: true,
        nama: true,
      },
    })

    if (!pegawai) {
      throw new ApiError(
        404,
        'EMPLOYEE_NOT_FOUND',
        'Pegawai tidak ditemukan atau sudah tidak aktif.',
      )
    }

    // 1. Simpan Surat Pernyataan ke database
    const suratPernyataan = await prisma.suratPernyataan.create({
      data: {
        pegawaiId: pegawai.id,
        nomorSurat: data.nomorSurat,
        jenisPerjalanan: data.jenisPerjalanan,
        tanggalPelaksanaan: parseTanggalSuratPernyataan(
          data.tanggalPelaksanaan,
          'Tanggal pelaksanaan',
        ),
        tanggalSurat: parseTanggalSuratPernyataan(
          data.tanggalSurat,
          'Tanggal surat',
        ),
      },
      include: {
        pegawai: {
          select: {
            nama: true,
            jabatan: true,
            nipBaru: true,
          },
        },
      },
    })

    // 2. Generate file .docx dan upload ke Google Drive
    const drive = await getGoogleDriveClient()
    const folders = await ensureGoogleDriveFolders()
    const buffer = await generateSuratPernyataanDocument(suratPernyataan.id)
    const filename = `Surat-Pernyataan-${pegawai.nama.replace(/[\\/:*?"<>|]/g, '-').trim()}.docx`

    const driveResult = await drive.files.create({
      requestBody: {
        name: filename,
        mimeType: GOOGLE_DOC_MIME_TYPE,
        parents: [folders.surat_tugas],
      },
      media: {
        mimeType: DOCX_MIME_TYPE,
        body: Readable.from(buffer),
      },
      fields: 'id, webViewLink',
    })

    const googleDriveFileId = driveResult.data.id

    if (!googleDriveFileId) {
      throw new Error('Gagal mengunggah dokumen ke Google Drive')
    }

    // 3. Pastikan master JenisDokumen untuk Surat Pernyataan ada
    let jenisDokumen = await prisma.jenisDokumen.findFirst({
      where: { kode: 'SURAT_PERNYATAAN' },
    })

    if (!jenisDokumen) {
      jenisDokumen = await prisma.jenisDokumen.create({
        data: {
          kode: 'SURAT_PERNYATAAN',
          nama: 'Surat Pernyataan',
        },
      })
    }

    // 4. Masukkan ke tabel ArsipDokumen agar otomatis muncul di halaman Arsip
    await prisma.arsipDokumen.create({
      data: {
        nomorDokumen: suratPernyataan.nomorSurat,
        judul: `Surat Pernyataan - ${pegawai.nama}`,
        tanggalDokumen: suratPernyataan.tanggalSurat,
        sumber: 'MODUL_SIMARLIN',
        sumberModul: 'SURAT_PERNYATAAN',
        sumberDokumenId: suratPernyataan.id,
        jenisDokumenId: jenisDokumen.id,
        googleDriveFileId,
        googleDriveFileName: filename,
        googleDriveMimeType: GOOGLE_DOC_MIME_TYPE,
        googleDriveFileSize: BigInt(buffer.length),
        googleDriveFolderId: folders.surat_tugas,
        createdById: user.id,
      },
    })

    return ok(suratPernyataan, 201)
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      throw new ApiError(
        409,
        'DUPLICATE_LETTER_NUMBER',
        'Nomor Surat Pernyataan sudah digunakan.',
      )
    }

    throw error
  }
})
