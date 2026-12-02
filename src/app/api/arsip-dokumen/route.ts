import { Prisma } from '@/generated/prisma/client'
import { Readable } from 'node:stream'
import { getGoogleDriveClient, ensureGoogleDriveFolders } from '@/lib/google/drive'
import { NextRequest } from 'next/server'

import { ApiError, ok, requireApiUser, withApi } from '@/lib/api'
import { prisma } from '@/lib/prisma'

export const GET = withApi(async (request: NextRequest) => {
  await requireApiUser()

  const params = request.nextUrl.searchParams
  const page = Math.max(1, Number(params.get('page')) || 1)
  const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 10))
  const search = params.get('search')?.trim()

  const where: Prisma.ArsipDokumenWhereInput = {
    ...(search && {
      OR: [
        {
          judul: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          nomorDokumen: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          jenisDokumen: {
            nama: {
              contains: search,
              mode: 'insensitive',
            },
          },
        },
      ],
    }),
  }

  const [data, total] = await prisma.$transaction([
    prisma.arsipDokumen.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        tanggalArsip: 'desc',
      },
      select: {
        id: true,
        nomorDokumen: true,
        judul: true,
        tanggalDokumen: true,
        tanggalArsip: true,
        keterangan: true,
        sumber: true,
        metodeTandaTangan: true,
        googleDriveFileName: true,
        googleDriveMimeType: true,
        jenisDokumen: {
          select: {
            id: true,
            kode: true,
            nama: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    }),
    prisma.arsipDokumen.count({ where }),
  ])

  return ok({
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
})


export const POST = withApi(async (request: NextRequest) => {
  const user = await requireApiUser()
  const formData = await request.formData()

  const sumber = formData.get('sumber')
  const sumberDokumenId = String(formData.get('sumberDokumenId') ?? '').trim()
  const jenisDokumenId = String(formData.get('jenisDokumenId') ?? '').trim()
  const nomorDokumen = String(formData.get('nomorDokumen') ?? '').trim()
  const judulInput = String(formData.get('judul') ?? '').trim()
  const tanggalInput = String(formData.get('tanggalDokumen') ?? '').trim()
  const metodeTandaTangan = formData.get('metodeTandaTangan')
  const keteranganInput = String(formData.get('keterangan') ?? '').trim()
  const uploadedFile = formData.get('file')

  if (!['MODUL_SIMARLIN', 'UNGGAH_MANUAL'].includes(String(sumber))) {
    throw new ApiError(400, 'INVALID_SOURCE', 'Sumber dokumen tidak valid.')
  }

  if (
    !['MANUAL', 'ELEKTRONIK', 'TIDAK_DICANTUMKAN'].includes(
      String(metodeTandaTangan),
    )
  ) {
    throw new ApiError(400, 'INVALID_SIGNATURE_METHOD', 'Metode tanda tangan tidak valid.')
  }

  const isModuleSource = sumber === 'MODUL_SIMARLIN'

  if (!isModuleSource && !jenisDokumenId) {
    throw new ApiError(
      400,
      'DOCUMENT_TYPE_REQUIRED',
      'Jenis dokumen wajib dipilih.',
    )
  }
  const tanggalManual = new Date(`${tanggalInput}T00:00:00.000Z`)

  if (
    !isModuleSource &&
    (!judulInput || !tanggalInput || Number.isNaN(tanggalManual.getTime()))
  ) {
    throw new ApiError(400, 'INVALID_METADATA', 'Judul dan tanggal dokumen wajib diisi.')
  }

  const drive = await getGoogleDriveClient()
  const folders = await ensureGoogleDriveFolders()

  let nomorFinal: string | null = nomorDokumen || null
  let judulFinal = judulInput
  let tanggalFinal = tanggalManual
  let sourceId: string | null = null

  if (!(uploadedFile instanceof File)) {
    throw new ApiError(400, 'FILE_REQUIRED', 'File dokumen bertanda tangan wajib diunggah.')
  }

  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ]

  if (!allowedTypes.includes(uploadedFile.type)) {
    throw new ApiError(400, 'INVALID_FILE_TYPE', 'Format file harus PDF, DOC, atau DOCX.')
  }

  if (uploadedFile.size === 0 || uploadedFile.size > 10 * 1024 * 1024) {
    throw new ApiError(400, 'INVALID_FILE_SIZE', 'Ukuran file harus lebih dari 0 dan maksimal 10 MB.')
  }

  if (isModuleSource) {
    if (!sumberDokumenId) {
      throw new ApiError(400, 'SOURCE_REQUIRED', 'Surat Tugas wajib dipilih.')
    }

    const suratTugas = await prisma.suratTugas.findFirst({
      where: {
        id: sumberDokumenId,
        status: 'DRAFT',
      },
      select: {
        id: true,
        nomorSurat: true,
        tanggalSurat: true,
        tujuan: true,
      },
    })

    if (!suratTugas) {
      throw new ApiError(404, 'SOURCE_NOT_FOUND', 'Surat Tugas tidak ditemukan atau sudah diarsipkan.')
    }

    nomorFinal = suratTugas.nomorSurat
    judulFinal = suratTugas.tujuan
    tanggalFinal = suratTugas.tanggalSurat
    sourceId = suratTugas.id
  }

  const fileBuffer = Buffer.from(await uploadedFile.arrayBuffer())
  const fileName = uploadedFile.name.replace(/[\\/\\:*?"<>|]/g, '_').slice(0, 240)
  const mimeType = uploadedFile.type

  const jenisDokumen = await prisma.jenisDokumen.findFirst({
    where: {
      aktif: true,
      ...(isModuleSource
        ? { kode: 'ST' }
        : { id: jenisDokumenId }),
    },
    select: {
      id: true,
    },
  })

  if (!jenisDokumen) {
    throw new ApiError(
      400,
      'DOCUMENT_TYPE_NOT_FOUND',
      'Jenis dokumen tidak ditemukan atau sudah tidak aktif.',
    )
  }

  const uploaded = await drive.files.create({
    requestBody: {
      name: fileName,
      mimeType,
      parents: [isModuleSource ? folders.arsip_tugas : folders.arsip_dokumen],
    },
    media: {
      mimeType,
      body: Readable.from(fileBuffer),
    },
    fields: 'id, name, mimeType, size',
  })

  const driveFileId = uploaded.data.id

  if (!driveFileId) {
    throw new Error('Gagal mengunggah dokumen ke Google Drive.')
  }

  try {
    const arsip = await prisma.$transaction(async (tx) => {
      if (sourceId) {
        const updated = await tx.suratTugas.updateMany({
          where: {
            id: sourceId,
            status: 'DRAFT',
          },
          data: {
            status: 'DIARSIPKAN',
          },
        })

        if (updated.count !== 1) {
          throw new ApiError(409, 'SOURCE_ALREADY_ARCHIVED', 'Surat Tugas sudah diarsipkan oleh proses lain.')
        }
      }

      return tx.arsipDokumen.create({
        data: {
          nomorDokumen: nomorFinal,
          judul: judulFinal,
          tanggalDokumen: tanggalFinal,
          keterangan: keteranganInput || null,
          sumber: isModuleSource ? 'MODUL_SIMARLIN' : 'UNGGAH_MANUAL',
          metodeTandaTangan: String(metodeTandaTangan) as
            | 'MANUAL'
            | 'ELEKTRONIK'
            | 'TIDAK_DICANTUMKAN',
          jenisDokumenId: jenisDokumen.id,
          sumberModul: isModuleSource ? 'SURAT_TUGAS' : null,
          sumberDokumenId: sourceId,
          googleDriveFileId: driveFileId,
          googleDriveFileName: fileName,
          googleDriveMimeType: mimeType,
          googleDriveFileSize: BigInt(fileBuffer.byteLength),
          googleDriveFolderId: isModuleSource ? folders.arsip_tugas : folders.arsip_dokumen,
          createdById: user.id,
        },
      })
    })

    return ok(arsip, 201)
  } catch (error) {
    await drive.files.delete({ fileId: driveFileId }).catch((cleanupError) => {
      console.error('Gagal menghapus file arsip setelah transaksi gagal:', cleanupError)
    })

    throw error
  }
})
