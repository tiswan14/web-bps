import { Readable } from 'node:stream'

import { prisma } from '@/lib/prisma'
import {
  ensureGoogleDriveFolders,
  getGoogleDriveClient,
} from '@/lib/google/drive'
import { generateSuratTugasDocument } from './surat-tugas-document.server'

const DOCX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

const GOOGLE_DOC_MIME_TYPE = 'application/vnd.google-apps.document'

export async function generateGoogleDocs(suratTugasId: string) {
  const suratTugas = await prisma.suratTugas.findUnique({
    where: { id: suratTugasId },
    select: {
      id: true,
      nomorSurat: true,
      googleDocId: true,
    },
  })

  if (!suratTugas) {
    throw new Error('Surat Tugas tidak ditemukan')
  }

  const drive = await getGoogleDriveClient()
  const folders = await ensureGoogleDriveFolders()
  const buffer = await generateSuratTugasDocument(suratTugasId)

  const filename = `Surat-Tugas-${suratTugas.nomorSurat}`

  const result = await drive.files.create({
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

  const googleDocId = result.data.id

  if (!googleDocId) {
    throw new Error('Gagal membuat dokumen Google Docs')
  }

  await prisma.suratTugas.update({
    where: { id: suratTugasId },
    data: {
      googleDocId,
      googleDocUpdatedAt: new Date(),
    },
  })

  if (suratTugas.googleDocId) {
    await drive.files.delete({
      fileId: suratTugas.googleDocId,
    }).catch((error) => {
      console.error('Gagal menghapus Google Docs sebelumnya:', error)
    })
  }

  return {
    fileId: googleDocId,
    url: result.data.webViewLink ??
      `https://docs.google.com/document/d/${googleDocId}/edit`,
  }
}
