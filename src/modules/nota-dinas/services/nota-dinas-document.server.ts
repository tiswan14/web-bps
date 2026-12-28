import Docxtemplater from 'docxtemplater'
import PizZip from 'pizzip'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'

export async function generateNotaDinasDocument(id: string) {
  const s = await prisma.notaDinas.findUnique({ where: { id } })
  if (!s) throw new ApiError(404, 'NOT_FOUND', 'Surat tidak ditemukan.')

  const nama = s.jenis === 'MEMORANDUM' ? 'memorandum' : 'nota-dinas'
  const template = await readFile(path.join(process.cwd(), `src/modules/nota-dinas/templates/${nama}-template.docx`))
  const doc = new Docxtemplater(new PizZip(template), {
    delimiters: { start: '{{', end: '}}' },
    paragraphLoop: true,
    linebreaks: true,
  })

  doc.render({
    nomor_surat: s.nomorSurat,
    tanggal_surat: new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(s.tanggalSurat),
    tempat_surat: s.tempatSurat ?? '',
    kepada: s.kepada,
    dari: s.dari ?? '',
    hal: s.hal,
    alinea_pembuka: s.alineaPembuka,
    isi: s.isi,
    alinea_penutup: s.alineaPenutup,
    nama_penandatangan: s.namaPenandatangan,
    jabatan_penandatangan: s.jabatanPenandatangan,
    adaTembusan: s.tembusan.length > 0,
    tembusan: s.tembusan.map((t, i) => ({ no: i + 1, nama: t })),
  })

  return { buffer: doc.toBuffer(), filename: `${nama}-${s.nomorSurat.replace(/[\\/:*?"<>|]/g, '-')}.docx` }
}
