import { prisma } from '@/lib/prisma'
import type { SuratPengantar } from '../types'

function toDTO(record: {
  id: string
  nomorSurat: string
  tempatSurat: string
  tanggalSurat: Date
  tujuan: string
  pengirimNama: string
  pengirimNip: string
  pengirimJabatan: string
  penerimaJabatan: string
  penerimaNama: string
  penerimaNip: string | null
  items: {
    id: string
    naskah: string
    banyaknya: string
    keterangan: string | null
  }[]
}): SuratPengantar {
  return {
    id: record.id,
    nomorSurat: record.nomorSurat,
    tempatSurat: record.tempatSurat,
    tanggalSurat: record.tanggalSurat.toISOString().split('T')[0],
    tujuan: record.tujuan,
    pengirimNama: record.pengirimNama,
    pengirimNip: record.pengirimNip,
    pengirimJabatan: record.pengirimJabatan,
    penerimaJabatan: record.penerimaJabatan,
    penerimaNama: record.penerimaNama,
    penerimaNip: record.penerimaNip ?? undefined,
    items: record.items.map((item) => ({
      id: item.id,
      naskah: item.naskah,
      banyaknya: item.banyaknya,
      keterangan: item.keterangan ?? '',
    })),
  }
}

export async function getAllSuratPengantar(): Promise<SuratPengantar[]> {
  const rows = await prisma.suratPengantar.findMany({
    include: {
      items: {
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
  return rows.map(toDTO)
}

export async function createSuratPengantar(
  input: Omit<SuratPengantar, 'id'>
): Promise<SuratPengantar> {
  const created = await prisma.suratPengantar.create({
    data: {
      nomorSurat: input.nomorSurat.trim(),
      tempatSurat: input.tempatSurat.trim(),
      tanggalSurat: new Date(input.tanggalSurat),
      tujuan: input.tujuan.trim(),
      pengirimNama: input.pengirimNama.trim(),
      pengirimNip: input.pengirimNip.trim(),
      pengirimJabatan: input.pengirimJabatan.trim(),
      penerimaJabatan: input.penerimaJabatan.trim(),
      penerimaNama: input.penerimaNama.trim(),
      penerimaNip: input.penerimaNip?.trim() || null,
      items: {
        create: input.items.map((item) => ({
          naskah: item.naskah.trim(),
          banyaknya: item.banyaknya.trim(),
          keterangan: item.keterangan?.trim() || null,
        })),
      },
    },
    include: { items: true },
  })
  return toDTO(created)
}

export async function updateSuratPengantar(
  id: string,
  input: Omit<SuratPengantar, 'id'>
): Promise<SuratPengantar> {
  const updated = await prisma.suratPengantar.update({
    where: { id },
    data: {
      nomorSurat: input.nomorSurat.trim(),
      tempatSurat: input.tempatSurat.trim(),
      tanggalSurat: new Date(input.tanggalSurat),
      tujuan: input.tujuan.trim(),
      pengirimNama: input.pengirimNama.trim(),
      pengirimNip: input.pengirimNip.trim(),
      pengirimJabatan: input.pengirimJabatan.trim(),
      penerimaJabatan: input.penerimaJabatan.trim(),
      penerimaNama: input.penerimaNama.trim(),
      penerimaNip: input.penerimaNip?.trim() || null,
      items: {
        deleteMany: {},
        create: input.items.map((item) => ({
          naskah: item.naskah.trim(),
          banyaknya: item.banyaknya.trim(),
          keterangan: item.keterangan?.trim() || null,
        })),
      },
    },
    include: { items: true },
  })
  return toDTO(updated)
}

export async function deleteSuratPengantar(id: string): Promise<void> {
  await prisma.suratPengantar.delete({ where: { id } })
}
