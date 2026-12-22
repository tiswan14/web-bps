import fs from 'node:fs'
import path from 'node:path'
import PizZip from 'pizzip'
import Docxtemplater from 'docxtemplater'
import type { SuratPengantar } from '../types'

function formatTanggalIndonesia(dateStr: string): string {
  const bulan = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ]
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return `${date.getDate()} ${bulan[date.getMonth()]} ${date.getFullYear()}`
}

export async function generateSuratPengantarDocument(
  data: SuratPengantar
): Promise<Buffer> {
  const templatePath = path.join(
    process.cwd(),
    'src/modules/surat-pengantar/templates/surat-pengantar.docx'
  )
  const content = fs.readFileSync(templatePath, 'binary')
  const zip = new PizZip(content)

  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
  })

  doc.render({
    nomorSurat: data.nomorSurat,
    tempatSurat: data.tempatSurat,
    tanggalSurat: formatTanggalIndonesia(data.tanggalSurat),
    tujuan: data.tujuan,
    items: data.items.map((item, idx) => ({
      no: idx + 1,
      naskah: item.naskah,
      banyaknya: item.banyaknya,
      keterangan: item.keterangan || '-',
    })),
    penerimaJabatan: data.penerimaJabatan,
    penerimaNama: data.penerimaNama,
    penerimaNip: data.penerimaNip || '................',
    pengirimJabatan: data.pengirimJabatan,
    pengirimNama: data.pengirimNama,
    pengirimNip: data.pengirimNip || '................',
  })

  return doc.getZip().generate({ type: 'nodebuffer' })
}
