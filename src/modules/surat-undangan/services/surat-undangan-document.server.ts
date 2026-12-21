import Docxtemplater from 'docxtemplater'
import PizZip from 'pizzip'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'

const SIFAT_LABEL: Record<string, string> = {
  B: 'Biasa',
  T: 'Terbatas',
  R: 'Rahasia',
  SR: 'Sangat Rahasia',
}

function formatTanggal(date: Date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

function formatHariTanggal(date: Date) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export async function generateSuratUndanganDocument(id: string) {
  const suratUndangan = await prisma.suratUndangan.findUnique({
    where: { id },
  })

  if (!suratUndangan) {
    throw new ApiError(
      404,
      'SURAT_UNDANGAN_NOT_FOUND',
      'Surat undangan tidak ditemukan.',
    )
  }

  const templatePath = path.join(
    process.cwd(),
    'src/modules/surat-undangan/templates/surat-undangan-template.docx',
  )

  const templateBuffer = await readFile(templatePath)
  const zip = new PizZip(templateBuffer)

  const doc = new Docxtemplater(zip, {
    delimiters: {
      start: '{{',
      end: '}}',
    },
    paragraphLoop: true,
    linebreaks: true,
  })

  doc.render({
    nomor_surat: suratUndangan.nomorSurat,
    tanggal_surat: formatTanggal(suratUndangan.tanggalSurat),
    sifat_surat: SIFAT_LABEL[suratUndangan.sifat] ?? suratUndangan.sifat,
    jumlah_lampiran: suratUndangan.jumlahLampiran || '-',
    nama_acara: suratUndangan.namaAcara,
    kepada: suratUndangan.kepada,
    tujuan: suratUndangan.tujuan,
    hari_tanggal: formatHariTanggal(suratUndangan.tanggalAcara),
    waktu: suratUndangan.waktu,
    tempat: suratUndangan.tempat,
    acara: suratUndangan.acara,
    nama_penandatangan: suratUndangan.namaPenandatangan,
    nip_penandatangan: suratUndangan.nipPenandatangan,
  })

  const safeNomor = suratUndangan.nomorSurat
    .replace(/[\\/:*?"<>|]/g, '-')
    .trim()

  return {
    buffer: doc.toBuffer(),
    filename: `Surat-Undangan-${safeNomor}.docx`,
  }
}
