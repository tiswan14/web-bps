import Docxtemplater from 'docxtemplater'
import PizZip from 'pizzip'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import type { SuratKeterangan } from '../types'

function formatTanggal(dateStr: string) {
  if (!dateStr) return '..........................'
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export async function generateSuratKeteranganDocument(data: SuratKeterangan) {
  const templateFile =
    data.jenis === 'SESEORANG'
      ? 'surat-keterangan-seseorang-template.docx'
      : 'surat-keterangan-peristiwa-template.docx'

  const templatePath = path.join(
    process.cwd(),
    'src/modules/surat-keterangan/templates',
    templateFile,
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
    nomor_surat: data.nomorSurat,
    pejabat_nama: data.pejabatNama,
    pejabat_nip: data.pejabatNip || '-',
    pejabat_jabatan: data.pejabatJabatan,
    daftar_orang: data.daftarOrang.map((orang) => ({
      nama: orang.nama,
      nip: orang.nip || '-',
      pangkat_golongan: orang.pangkatGolongan || '-',
      jabatan: orang.jabatan,
    })),
    hari_peristiwa: data.hariPeristiwa || '........',
    tanggal_peristiwa: data.tanggalPeristiwa
      ? formatTanggal(data.tanggalPeristiwa)
      : '........................',
    isi_keterangan: data.isiKeterangan,
    tempat_surat: data.tempatSurat,
    tanggal_surat: formatTanggal(data.tanggalSurat),
  })

  return doc.toBuffer()
}
