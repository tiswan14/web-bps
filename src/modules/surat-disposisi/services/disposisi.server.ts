import { Prisma } from '@/generated/prisma/client'
import { ApiError } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import type { CreateDisposisiInput, DisposisiQuery, UpdateDisposisiInput } from '../schemas/surat-disposisi.schema'

const toDateOnly = (v: string) => new Date(`${v}T00:00:00.000Z`)
const fromDateOnly = (d: Date) => d.toISOString().slice(0, 10)

const disposisiSelect = {
  id: true, suratId: true, kepadaPegawaiId: true, instruksi: true, tanggal: true, createdAt: true, updatedAt: true,
  surat: { select: { id: true, jenis: true, nomor: true, tanggal: true, asalTujuan: true, perihal: true, sifat: true, fileArsip: { select: { id: true, namaFile: true, mimeType: true } } } },
  kepada: { select: { id: true, nama: true, jabatan: true } },
  pencatat: { select: { id: true, username: true, pegawai: { select: { nama: true } } } },
} satisfies Prisma.DisposisiSelect

type DisposisiRow = Prisma.DisposisiGetPayload<{ select: typeof disposisiSelect }>
function toDisposisiDto(r: DisposisiRow) {
  return {
    id: r.id, suratId: r.suratId, kepadaPegawaiId: r.kepadaPegawaiId,
    instruksi: r.instruksi, tanggal: fromDateOnly(r.tanggal),
    surat: { ...r.surat, tanggal: fromDateOnly(r.surat.tanggal) },
    kepada: r.kepada,
    pencatat: { id: r.pencatat.id, nama: r.pencatat.pegawai?.nama ?? r.pencatat.username },
    createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString(),
  }
}

export async function getDisposisiList(q: DisposisiQuery) {
  const where: Prisma.DisposisiWhereInput = {}
  if (q.suratId) where.suratId = q.suratId
  if (q.kepadaPegawaiId) where.kepadaPegawaiId = q.kepadaPegawaiId
  if (q.tahun) where.tanggal = { gte: new Date(Date.UTC(q.tahun, 0, 1)), lt: new Date(Date.UTC(q.tahun + 1, 0, 1)) }
  if (q.search) {
    where.OR = [
      { instruksi: { contains: q.search, mode: 'insensitive' } },
      { kepada: { nama: { contains: q.search, mode: 'insensitive' } } },
      { surat: { nomor: { contains: q.search, mode: 'insensitive' } } },
      { surat: { perihal: { contains: q.search, mode: 'insensitive' } } },
      { surat: { asalTujuan: { contains: q.search, mode: 'insensitive' } } },
    ]
  }
  const [total, rows] = await Promise.all([
    prisma.disposisi.count({ where }),
    prisma.disposisi.findMany({ where, orderBy: [{ tanggal: 'desc' }, { createdAt: 'desc' }], skip: (q.page - 1) * q.limit, take: q.limit, select: disposisiSelect }),
  ])
  return {
    items: rows.map(toDisposisiDto),
    pagination: { page: q.page, limit: q.limit, total, totalPages: Math.max(1, Math.ceil(total / q.limit)) },
  }
}

export async function getDisposisiById(id: string) {
  const r = await prisma.disposisi.findUnique({ where: { id }, select: disposisiSelect })
  if (!r) throw new ApiError(404, 'DISPOSISI_NOT_FOUND', 'Disposisi tidak ditemukan.')
  return toDisposisiDto(r)
}

export async function createDisposisi(input: CreateDisposisiInput, userId: string) {
  const [surat, pegawai] = await Promise.all([
    prisma.surat.findUnique({ where: { id: input.suratId }, select: { id: true } }),
    prisma.pegawai.findUnique({ where: { id: input.kepadaPegawaiId }, select: { id: true } }),
  ])
  if (!surat) throw new ApiError(404, 'SURAT_NOT_FOUND', 'Surat tidak ditemukan.')
  if (!pegawai) throw new ApiError(404, 'PEGAWAI_NOT_FOUND', 'Pegawai tujuan tidak ditemukan.')
  const r = await prisma.disposisi.create({
    data: { suratId: input.suratId, kepadaPegawaiId: input.kepadaPegawaiId, dicatatOleh: userId, instruksi: input.instruksi, tanggal: toDateOnly(input.tanggal) },
    select: disposisiSelect,
  })
  return toDisposisiDto(r)
}

export async function updateDisposisi(id: string, input: UpdateDisposisiInput) {
  const existing = await prisma.disposisi.findUnique({ where: { id }, select: { id: true } })
  if (!existing) throw new ApiError(404, 'DISPOSISI_NOT_FOUND', 'Disposisi tidak ditemukan.')
  const data: Prisma.DisposisiUpdateInput = {}
  if (input.suratId !== undefined) {
    const s = await prisma.surat.findUnique({ where: { id: input.suratId }, select: { id: true } })
    if (!s) throw new ApiError(404, 'SURAT_NOT_FOUND', 'Surat tidak ditemukan.')
    data.surat = { connect: { id: input.suratId } }
  }
  if (input.kepadaPegawaiId !== undefined) {
    const p = await prisma.pegawai.findUnique({ where: { id: input.kepadaPegawaiId }, select: { id: true } })
    if (!p) throw new ApiError(404, 'PEGAWAI_NOT_FOUND', 'Pegawai tujuan tidak ditemukan.')
    data.kepada = { connect: { id: input.kepadaPegawaiId } }
  }
  if (input.instruksi !== undefined) data.instruksi = input.instruksi
  if (input.tanggal !== undefined) data.tanggal = toDateOnly(input.tanggal)
  return toDisposisiDto(await prisma.disposisi.update({ where: { id }, data, select: disposisiSelect }))
}

export async function deleteDisposisi(id: string) {
  try {
    await prisma.disposisi.delete({ where: { id } })
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') throw new ApiError(404, 'DISPOSISI_NOT_FOUND', 'Disposisi tidak ditemukan.')
    throw err
  }
  return { deleted: true }
}
