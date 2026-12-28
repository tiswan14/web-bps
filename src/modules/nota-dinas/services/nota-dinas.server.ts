import { del } from '@vercel/blob'
import { Prisma } from '@/generated/prisma/client'
import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import type { NotaDinasInput, NotaDinasUpdateInput } from '../schemas/nota-dinas.schema'

type Jenis = NotaDinasInput['jenis']
const sembunyi = { arsipUrl: true, arsipPathname: true } as const

export function getNotaDinasList(jenis: Jenis) {
  return prisma.notaDinas.findMany({
    where: { jenis },
    orderBy: [{ tahun: 'desc' }, { nomorUrut: 'desc' }],
    omit: sembunyi,
  })
}

async function lengkapi(jenis: Jenis, input: NotaDinasUpdateInput) {
  if (jenis === 'NOTA_DINAS' && !input.dari) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Dari wajib diisi.')
  }
  if (jenis === 'MEMORANDUM' && !input.tempatSurat) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Tempat surat wajib diisi.')
  }
  const ttd = await prisma.pegawai.findFirst({ where: { id: input.penandatanganId, aktif: true } })
  if (!ttd) throw new ApiError(404, 'SIGNER_NOT_FOUND', 'Penandatangan tidak ditemukan.')

  return {
    ...input,
    dari: jenis === 'NOTA_DINAS' ? input.dari : null,
    tempatSurat: jenis === 'MEMORANDUM' ? input.tempatSurat : null,
    namaPenandatangan: ttd.nama,
    jabatanPenandatangan: ttd.jabatan,
  }
}

export async function createNotaDinas(input: NotaDinasInput) {
  const { jenis, kodeKlasifikasi, ...isian } = input
  const data = await lengkapi(jenis, isian)
  const hariIni = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
  const tanggalSurat = new Date(`${hariIni}T00:00:00.000Z`)
  const tahun = tanggalSurat.getUTCFullYear()

  for (let coba = 1; coba <= 3; coba++) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const terakhir = await tx.notaDinas.aggregate({ where: { tahun }, _max: { nomorUrut: true } })
          const nomorUrut = (terakhir._max.nomorUrut ?? 0) + 1
          return tx.notaDinas.create({
            data: {
              ...data,
              jenis,
              kodeKlasifikasi,
              tahun,
              nomorUrut,
              tanggalSurat,
              nomorSurat: `${String(nomorUrut).padStart(3, '0')}/32180/${kodeKlasifikasi}/${tahun}`,
            },
            omit: sembunyi,
          })
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      )
    } catch (error) {
      const code = (error as { code?: string }).code
      if (code !== 'P2034' && code !== 'P2002') throw error
    }
  }
  throw new ApiError(409, 'NUMBER_CONFLICT', 'Nomor sedang dipakai, silakan simpan lagi.')
}

async function cariDraft(id: string) {
  const surat = await prisma.notaDinas.findUnique({ where: { id } })
  if (!surat) throw new ApiError(404, 'NOT_FOUND', 'Surat tidak ditemukan.')
  if (surat.status !== 'DRAFT') {
    throw new ApiError(409, 'NOT_DRAFT', 'Surat yang sudah diarsipkan tidak dapat diubah atau dihapus.')
  }
  return surat
}

export async function updateNotaDinas(id: string, input: NotaDinasUpdateInput) {
  const surat = await cariDraft(id)
  return prisma.notaDinas.update({
    where: { id, status: 'DRAFT' },
    data: await lengkapi(surat.jenis, input),
    omit: sembunyi,
  })
}

export async function deleteNotaDinas(id: string) {
  const surat = await cariDraft(id)
  await prisma.notaDinas.delete({ where: { id, status: 'DRAFT' } })
  if (surat.arsipPathname) await del(surat.arsipPathname)
  return { id }
}
