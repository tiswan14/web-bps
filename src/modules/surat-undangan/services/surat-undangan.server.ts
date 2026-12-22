import { del } from '@vercel/blob'
import { Prisma } from '@/generated/prisma/client'
import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import type {
  SuratUndanganInput,
  SuratUndanganUpdateInput,
} from '../schemas/surat-undangan.schema'

export function getSuratUndanganList(jenis?: 'INTERNAL' | 'EKSTERNAL') {
  return prisma.suratUndangan.findMany({
    where: { jenis },
    orderBy: [{ tahun: 'desc' }, { nomorUrut: 'desc' }, { createdAt: 'desc' }],
    omit: { arsipUrl: true, arsipPathname: true },
  })
}

async function cariPenandatangan() {
  const cari = (jabatan: string) =>
    prisma.pegawai.findFirst({
      where: { aktif: true, jabatan: { contains: jabatan, mode: 'insensitive' } },
    })

  const pegawai =
    (await cari('Kepala Subbagian Umum')) ??
    (await cari('Kepala BPS')) ??
    (await cari('Kepala Badan Pusat Statistik'))

  if (!pegawai) {
    throw new ApiError(404, 'SIGNER_NOT_FOUND', 'Penandatangan tidak ditemukan di data pegawai.')
  }
  return pegawai
}

export async function createSuratUndangan(input: SuratUndanganInput) {
  const { isSisip, tanggalManual, ...data } = input
  const hariIni = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
  const tgl = isSisip ? tanggalManual : hariIni

  if (!tgl || !/^\d{4}-\d{2}-\d{2}$/.test(tgl) || tgl > hariIni) {
    throw new ApiError(400, 'INVALID_DATE', 'Tanggal surat tidak valid.')
  }

  const tanggalSurat = new Date(`${tgl}T00:00:00.000Z`)
  const tahun = tanggalSurat.getUTCFullYear()
  const ttd = await cariPenandatangan()

  for (let coba = 1; coba <= 3; coba++) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const terakhir = await tx.suratUndangan.aggregate({
            where: { tahun, isSisip: false, ...(isSisip && { tanggalSurat: { lte: tanggalSurat } }) },
            _max: { nomorUrut: true },
          })
          const maks = terakhir._max.nomorUrut

          if (isSisip && !maks) {
            throw new ApiError(400, 'NO_BASE_NUMBER', 'Belum ada nomor pada tanggal itu untuk disisipi.')
          }

          const nomorUrut = isSisip ? maks! : (maks ?? 0) + 1
          let akhiran = ''

          if (isSisip) {
            const sisipan = await tx.suratUndangan.findMany({
              where: { tahun, nomorUrut, isSisip: true },
              select: { nomorSurat: true },
            })
            const angka = sisipan.map((s) => Number(s.nomorSurat.match(/\.(\d+)\//)?.[1] ?? 0))
            akhiran = `.${Math.max(0, ...angka) + 1}`
          }

          const urut = String(nomorUrut).padStart(3, '0')
          const awalan = data.jenis === 'EKSTERNAL' ? `${data.sifat}-` : ''

          return tx.suratUndangan.create({
            data: {
              ...data,
              isSisip,
              tanggalSurat,
              tahun,
              nomorUrut,
              nomorSurat: `${awalan}${urut}${akhiran}/32180/${data.kodeKlasifikasi}/${tahun}`,
              tanggalAcara: new Date(`${data.tanggalAcara}T00:00:00.000Z`),
              penandatanganId: ttd.id,
              namaPenandatangan: ttd.nama,
              nipPenandatangan: ttd.nipBaru,
              jabatanPenandatangan: ttd.jabatan,
            },
            omit: { arsipUrl: true, arsipPathname: true },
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

export async function deleteSuratUndangan(id: string) {
  const surat = await prisma.suratUndangan.findUnique({
    where: { id },
    select: { arsipPathname: true, status: true },
  })
  if (!surat) throw new ApiError(404, 'NOT_FOUND', 'Surat undangan tidak ditemukan.')
  if (surat.status !== 'DRAFT') {
    throw new ApiError(409, 'NOT_DELETABLE', 'Surat yang sudah diarsipkan tidak dapat dihapus.')
  }

  await prisma.suratUndangan.delete({ where: { id } })
  if (surat.arsipPathname) await del(surat.arsipPathname)
  return { id }
}

export async function updateSuratUndangan(
  id: string,
  input: SuratUndanganUpdateInput,
) {
  const surat = await prisma.suratUndangan.findUnique({
    where: { id },
    select: { status: true },
  })

  if (!surat) {
    throw new ApiError(404, 'NOT_FOUND', 'Surat undangan tidak ditemukan.')
  }

  if (surat.status !== 'DRAFT') {
    throw new ApiError(
      409,
      'NOT_EDITABLE',
      'Surat yang sudah diarsipkan tidak dapat diedit. Buat surat baru sebagai ralat atau pembatalan.',
    )
  }

  try {
    return await prisma.suratUndangan.update({
      where: { id, status: 'DRAFT' },
      data: {
        ...input,
        tanggalAcara: new Date(`${input.tanggalAcara}T00:00:00.000Z`),
      },
      omit: { arsipUrl: true, arsipPathname: true },
    })
  } catch (error) {
    if ((error as { code?: string }).code === 'P2025') {
      throw new ApiError(
        409,
        'NOT_EDITABLE',
        'Surat sudah berubah status, silakan muat ulang halaman.',
      )
    }
    throw error
  }
}
