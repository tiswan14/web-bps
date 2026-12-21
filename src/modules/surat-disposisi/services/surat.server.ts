import { del } from '@vercel/blob'
import { Prisma } from '@/generated/prisma/client'
import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import type { CreateSuratInput, SuratQuery, UpdateSuratInput } from '../schemas/surat-disposisi.schema'
import { suratArsipSelect, toSuratArsipDto } from './surat-arsip.server'

const toDateOnly = (v: string) => new Date(`${v}T00:00:00.000Z`)
const fromDateOnly = (d: Date) => d.toISOString().slice(0, 10)
const pencatatSelect = { id: true, username: true, pegawai: { select: { nama: true } } } satisfies Prisma.UserSelect

const suratSelect = {
  id: true, jenis: true, nomor: true, tanggal: true, asalTujuan: true, perihal: true,
  sifat: true, pengantaran: true, status: true, createdAt: true, updatedAt: true,
  pencatat: { select: pencatatSelect },
  fileArsip: { select: suratArsipSelect },
  _count: { select: { disposisi: true } },
} satisfies Prisma.SuratSelect

const suratDetailSelect = {
  ...suratSelect,
  disposisi: {
    orderBy: [{ tanggal: 'desc' }, { createdAt: 'desc' }],
    select: {
      id: true, suratId: true, kepadaPegawaiId: true, instruksi: true, tanggal: true, createdAt: true, updatedAt: true,
      kepada: { select: { id: true, nama: true, jabatan: true } },
      pencatat: { select: pencatatSelect },
    },
  },
} satisfies Prisma.SuratSelect

type SuratRow = Prisma.SuratGetPayload<{ select: typeof suratSelect }>
function toSuratDto(r: SuratRow) {
  return {
    id: r.id, jenis: r.jenis, nomor: r.nomor, tanggal: fromDateOnly(r.tanggal),
    asalTujuan: r.asalTujuan, perihal: r.perihal, sifat: r.sifat,
    pengantaran: r.pengantaran, status: r.status,
    pencatat: { id: r.pencatat.id, nama: r.pencatat.pegawai?.nama ?? r.pencatat.username },
    fileArsip: r.fileArsip ? toSuratArsipDto(r.fileArsip) : null,
    jumlahDisposisi: r._count.disposisi,
    createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString(),
  }
}

export async function getSuratList(q: SuratQuery) {
  const where: Prisma.SuratWhereInput = {}
  if (q.jenis) where.jenis = q.jenis
  if (q.sifat) where.sifat = q.sifat
  if (q.arsip === 'ada') where.fileArsip = { isNot: null }
  if (q.arsip === 'belum') where.fileArsip = null
  if (q.tahun) where.tanggal = { gte: new Date(Date.UTC(q.tahun, 0, 1)), lt: new Date(Date.UTC(q.tahun + 1, 0, 1)) }
  if (q.search) {
    where.OR = [
      { nomor: { contains: q.search, mode: 'insensitive' } },
      { asalTujuan: { contains: q.search, mode: 'insensitive' } },
      { perihal: { contains: q.search, mode: 'insensitive' } },
    ]
  }
  const [total, rows, masuk, keluar, penting, belumArsip, totalDisposisi] = await Promise.all([
    prisma.surat.count({ where }),
    prisma.surat.findMany({ where, orderBy: [{ tanggal: 'desc' }, { createdAt: 'desc' }], skip: (q.page - 1) * q.limit, take: q.limit, select: suratSelect }),
    prisma.surat.count({ where: { jenis: 'MASUK' } }),
    prisma.surat.count({ where: { jenis: 'KELUAR' } }),
    prisma.surat.count({ where: { sifat: 'PENTING' } }),
    prisma.surat.count({ where: { fileArsip: null } }),
    prisma.disposisi.count(),
  ])
  return {
    items: rows.map(toSuratDto),
    pagination: { page: q.page, limit: q.limit, total, totalPages: Math.max(1, Math.ceil(total / q.limit)) },
    summary: { masuk, keluar, penting, belumArsip, totalDisposisi },
  }
}

export async function getSuratById(id: string) {
  const r = await prisma.surat.findUnique({ where: { id }, select: suratDetailSelect })
  if (!r) throw new ApiError(404, 'SURAT_NOT_FOUND', 'Surat tidak ditemukan.')
  return {
    ...toSuratDto(r),
    disposisi: r.disposisi.map((d) => ({
      id: d.id, suratId: d.suratId, kepadaPegawaiId: d.kepadaPegawaiId, instruksi: d.instruksi,
      tanggal: fromDateOnly(d.tanggal), kepada: d.kepada,
      pencatat: { id: d.pencatat.id, nama: d.pencatat.pegawai?.nama ?? d.pencatat.username },
      createdAt: d.createdAt.toISOString(), updatedAt: d.updatedAt.toISOString(),
    })),
  }
}

export async function createSurat(input: CreateSuratInput, userId: string) {
  const r = await prisma.surat.create({
    data: {
      jenis: input.jenis, nomor: input.nomor, tanggal: toDateOnly(input.tanggal),
      asalTujuan: input.asalTujuan, perihal: input.perihal, sifat: input.sifat,
      pengantaran: input.pengantaran || null, status: input.status || null, dicatatOleh: userId,
    },
    select: suratSelect,
  })
  return toSuratDto(r)
}

export async function updateSurat(id: string, input: UpdateSuratInput) {
  const data: Prisma.SuratUpdateInput = {}
  if (input.jenis !== undefined) data.jenis = input.jenis
  if (input.nomor !== undefined) data.nomor = input.nomor
  if (input.tanggal !== undefined) data.tanggal = toDateOnly(input.tanggal)
  if (input.asalTujuan !== undefined) data.asalTujuan = input.asalTujuan
  if (input.perihal !== undefined) data.perihal = input.perihal
  if (input.sifat !== undefined) data.sifat = input.sifat
  if (input.pengantaran !== undefined) data.pengantaran = input.pengantaran || null
  if (input.status !== undefined) data.status = input.status || null
  try {
    return toSuratDto(await prisma.surat.update({ where: { id }, data, select: suratSelect }))
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') throw new ApiError(404, 'SURAT_NOT_FOUND', 'Surat tidak ditemukan.')
    throw err
  }
}

export async function deleteSurat(id: string) {
  const existing = await prisma.surat.findUnique({
    where: { id },
    select: { id: true, fileArsip: { select: { pathname: true } }, _count: { select: { disposisi: true } } },
  })
  if (!existing) throw new ApiError(404, 'SURAT_NOT_FOUND', 'Surat tidak ditemukan.')
  if (existing._count.disposisi > 0) throw new ApiError(409, 'SURAT_HAS_DISPOSISI', 'Surat tidak dapat dihapus karena masih memiliki riwayat disposisi.')
  try {
    await prisma.surat.delete({ where: { id } })
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') throw new ApiError(409, 'SURAT_HAS_DISPOSISI', 'Surat tidak dapat dihapus karena masih memiliki riwayat disposisi.')
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') throw new ApiError(404, 'SURAT_NOT_FOUND', 'Surat tidak ditemukan.')
    throw err
  }
  if (existing.fileArsip?.pathname) await del(existing.fileArsip.pathname).catch((e: unknown) => console.error('Gagal hapus blob surat:', e))
  return { deleted: true }
}
