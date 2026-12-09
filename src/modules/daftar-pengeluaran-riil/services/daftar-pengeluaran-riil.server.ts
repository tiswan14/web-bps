import { del } from '@vercel/blob'

import type { Prisma } from '@/generated/prisma/client'
import { ApiError } from '@/lib/api'
import { toDateOnly } from '@/lib/date'
import { prisma } from '@/lib/prisma'
import { KODE_PENGELOLA_PPK } from '@/modules/daftar-pengeluaran-riil/constants/daftar-pengeluaran-riil.constant'
import type {
  DaftarPengeluaranRiilFormInput,
  DaftarPengeluaranRiilListParams,
  PpkOption,
} from '@/modules/daftar-pengeluaran-riil/types/daftar-pengeluaran-riil.type'

const daftarPengeluaranRiilSelect = {
  id: true,
  pegawaiId: true,
  namaPelaksana: true,
  nipPelaksana: true,
  ppkId: true,
  namaPpk: true,
  nipPpk: true,
  nomorSpd: true,
  tanggalSpd: true,
  asal: true,
  tujuan: true,
  jumlah: true,
  dasarTarif: true,
  tanggalDokumen: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  fileArsip: {
    select: {
      id: true,
      namaFile: true,
      mimeType: true,
      ukuran: true,
      uploadedAt: true,
    },
  },
} satisfies Prisma.DaftarPengeluaranRiilSelect

type DaftarPengeluaranRiilRecord = Prisma.DaftarPengeluaranRiilGetPayload<{
  select: typeof daftarPengeluaranRiilSelect
}>

function toDto(record: DaftarPengeluaranRiilRecord) {
  return {
    ...record,
    fileArsip: record.fileArsip
      ? { ...record.fileArsip, ukuran: Number(record.fileArsip.ukuran) }
      : null,
  }
}

function toScalarData(input: DaftarPengeluaranRiilFormInput) {
  return {
    nomorSpd: input.nomorSpd,
    tanggalSpd: toDateOnly(input.tanggalSpd),
    asal: input.asal,
    tujuan: input.tujuan,
    jumlah: input.jumlah,
    tanggalDokumen: toDateOnly(input.tanggalDokumen),
  }
}

async function findPelaksanaAktif(id: string) {
  const pegawai = await prisma.pegawai.findFirst({
    where: { id, aktif: true },
    select: { id: true, nama: true, nipBaru: true },
  })

  if (!pegawai) {
    throw new ApiError(
      404,
      'EMPLOYEE_NOT_FOUND',
      'Pegawai pelaksana tidak ditemukan atau sudah tidak aktif.',
    )
  }

  return pegawai
}

async function findPpkAktif(id: string) {
  const ppk = await prisma.pegawai.findFirst({
    where: {
      id,
      aktif: true,
      pengelolaAnggaran: { kode: KODE_PENGELOLA_PPK },
    },
    select: { id: true, nama: true, nipBaru: true },
  })

  if (!ppk) {
    throw new ApiError(
      422,
      'PPK_NOT_VALID',
      'PPK tidak valid. Pilih pegawai aktif dengan kode pengelola anggaran PPK.',
    )
  }

  return ppk
}

export function getPpkOptions(): Promise<PpkOption[]> {
  return prisma.pegawai.findMany({
    where: {
      aktif: true,
      pengelolaAnggaran: { kode: KODE_PENGELOLA_PPK },
    },
    select: { id: true, nama: true, nipBaru: true },
    orderBy: { nama: 'asc' },
  })
}

export async function getDaftarPengeluaranRiilList(
  params: DaftarPengeluaranRiilListParams,
) {
  const { search, page, limit, status, pegawaiId } = params

  const where: Prisma.DaftarPengeluaranRiilWhereInput = {
    ...(search && {
      OR: [
        { namaPelaksana: { contains: search, mode: 'insensitive' } },
        { nipPelaksana: { contains: search, mode: 'insensitive' } },
        { nomorSpd: { contains: search, mode: 'insensitive' } },
      ],
    }),
    ...(status && { status }),
    ...(pegawaiId && { pegawaiId }),
  }

  const [items, total] = await prisma.$transaction([
    prisma.daftarPengeluaranRiil.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: [{ tanggalDokumen: 'desc' }, { createdAt: 'desc' }],
      select: daftarPengeluaranRiilSelect,
    }),
    prisma.daftarPengeluaranRiil.count({ where }),
  ])

  return {
    data: items.map(toDto),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  }
}

export async function getDaftarPengeluaranRiilById(id: string) {
  const record = await prisma.daftarPengeluaranRiil.findUnique({
    where: { id },
    select: daftarPengeluaranRiilSelect,
  })

  if (!record) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Daftar pengeluaran riil tidak ditemukan.',
    )
  }

  return toDto(record)
}

export async function createDaftarPengeluaranRiil(
  input: DaftarPengeluaranRiilFormInput,
) {
  const [pelaksana, ppk] = await Promise.all([
    findPelaksanaAktif(input.pegawaiId),
    findPpkAktif(input.ppkId),
  ])

  const record = await prisma.daftarPengeluaranRiil.create({
    data: {
      ...toScalarData(input),
      pegawaiId: pelaksana.id,
      namaPelaksana: pelaksana.nama,
      nipPelaksana: pelaksana.nipBaru,
      ppkId: ppk.id,
      namaPpk: ppk.nama,
      nipPpk: ppk.nipBaru,
    },
    select: daftarPengeluaranRiilSelect,
  })

  return toDto(record)
}

export async function updateDaftarPengeluaranRiil(
  id: string,
  input: DaftarPengeluaranRiilFormInput,
) {
  const existing = await prisma.daftarPengeluaranRiil.findUnique({
    where: { id },
    select: { pegawaiId: true, ppkId: true },
  })

  if (!existing) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Daftar pengeluaran riil tidak ditemukan.',
    )
  }

  // Snapshot nama dan NIP hanya diperbarui jika orangnya diganti.
  const [pelaksana, ppk] = await Promise.all([
    input.pegawaiId !== existing.pegawaiId
      ? findPelaksanaAktif(input.pegawaiId)
      : null,
    input.ppkId !== existing.ppkId ? findPpkAktif(input.ppkId) : null,
  ])

  const record = await prisma.daftarPengeluaranRiil.update({
    where: { id },
    data: {
      ...toScalarData(input),
      pegawaiId: input.pegawaiId,
      ppkId: input.ppkId,
      ...(pelaksana && {
        namaPelaksana: pelaksana.nama,
        nipPelaksana: pelaksana.nipBaru,
      }),
      ...(ppk && {
        namaPpk: ppk.nama,
        nipPpk: ppk.nipBaru,
      }),
    },
    select: daftarPengeluaranRiilSelect,
  })

  return toDto(record)
}

export async function deleteDaftarPengeluaranRiil(id: string) {
  const existing = await prisma.daftarPengeluaranRiil.findUnique({
    where: { id },
    select: { fileArsip: { select: { pathname: true } } },
  })

  if (!existing) {
    throw new ApiError(
      404,
      'NOT_FOUND',
      'Daftar pengeluaran riil tidak ditemukan.',
    )
  }

  // Database dulu. Baris arsip ikut terhapus lewat onDelete: Cascade.
  await prisma.daftarPengeluaranRiil.delete({ where: { id } })

  if (existing.fileArsip) {
    await del(existing.fileArsip.pathname).catch((error: unknown) => {
      console.error('Gagal menghapus file Blob saat delete DPR:', error)
    })
  }
}
