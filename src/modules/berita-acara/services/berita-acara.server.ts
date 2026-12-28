import { del } from '@vercel/blob'

import { Prisma } from '@/generated/prisma/client'
import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import type {
  BeritaAcaraBmnInput,
  BeritaAcaraBmnUpdateInput,
  BeritaAcaraInput,
  BeritaAcaraUpdateInput,
} from '../schemas/berita-acara.schema'

const omit = { arsipUrl: true, arsipPathname: true } as const

export function getBeritaAcaraList(jenis: 'PERSEDIAAN' | 'BMN' = 'PERSEDIAAN') {
  return prisma.beritaAcara.findMany({
    where: { jenis },
    orderBy: [{ tahun: 'desc' }, { nomorUrut: 'desc' }],
    omit,
  })
}

async function salinPihak(pertamaId: string, keduaId: string) {
  const [a, b] = await Promise.all(
    [pertamaId, keduaId].map((id) => prisma.pegawai.findUnique({ where: { id } })),
  )
  if (!a || !b) throw new ApiError(404, 'PEGAWAI_NOT_FOUND', 'Pegawai tidak ditemukan.')

  return {
    namaPertama: a.nama,
    nipPertama: a.nipBaru,
    jabatanPertama: a.jabatan,
    namaKedua: b.nama,
    nipKedua: b.nipBaru,
    jabatanKedua: b.jabatan,
  }
}

export async function createBeritaAcara(
  input: BeritaAcaraInput | BeritaAcaraBmnInput,
  jenis: 'PERSEDIAAN' | 'BMN' = 'PERSEDIAAN',
) {
  const pihak = await salinPihak(input.pertamaId, input.keduaId)
  const tanggalSurat = new Date(`${input.tanggalSurat}T00:00:00.000Z`)
  const tahun = tanggalSurat.getUTCFullYear()

  for (let coba = 1; coba <= 3; coba++) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const terakhir = await tx.beritaAcara.aggregate({
            where: { jenis, tahun },
            _max: { nomorUrut: true },
          })
          const nomorUrut = (terakhir._max.nomorUrut ?? 0) + 1

          return tx.beritaAcara.create({
            data: {
              ...input,
              ...pihak,
              jenis,
              tanggalSurat,
              tahun,
              nomorUrut,
              nomorSurat: `${String(nomorUrut).padStart(3, '0')}/32180/${jenis === 'BMN' ? 'BAST-BMN' : 'BAST'}/${tahun}`,
            },
            omit,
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

async function pastikanDraft(id: string) {
  const surat = await prisma.beritaAcara.findUnique({
    where: { id },
    select: { status: true, arsipPathname: true },
  })
  if (!surat) throw new ApiError(404, 'NOT_FOUND', 'Berita acara tidak ditemukan.')
  if (surat.status !== 'DRAFT') {
    throw new ApiError(409, 'ARCHIVED', 'Berita acara yang sudah diarsipkan tidak dapat diubah atau dihapus.')
  }
  return surat
}

export async function updateBeritaAcara(id: string, input: BeritaAcaraUpdateInput | BeritaAcaraBmnUpdateInput) {
  await pastikanDraft(id)
  const pihak = await salinPihak(input.pertamaId, input.keduaId)

  return prisma.beritaAcara.update({
    where: { id, status: 'DRAFT' },
    data: { ...input, ...pihak },
    omit,
  })
}

export async function deleteBeritaAcara(id: string) {
  const surat = await pastikanDraft(id)
  await prisma.beritaAcara.delete({ where: { id, status: 'DRAFT' } })
  if (surat.arsipPathname) await del(surat.arsipPathname)
  return { id }
}
