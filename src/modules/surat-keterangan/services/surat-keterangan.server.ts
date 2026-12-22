import { prisma } from '@/lib/prisma'
import type { SuratKeterangan } from '../types'

function toIsoDate(value: Date | null): string {
  if (!value) return ''
  return value.toISOString().split('T')[0]
}

function mapRecord(row: {
  id: string
  nomorSurat: string
  jenis: 'SESEORANG' | 'PERISTIWA'
  pejabatNama: string
  pejabatNip: string
  pejabatJabatan: string
  hariPeristiwa: string | null
  tanggalPeristiwa: Date | null
  isiKeterangan: string
  tempatSurat: string
  tanggalSurat: Date
  daftarOrang: {
    id: string
    nama: string
    nip: string
    pangkatGolongan: string
    jabatan: string
  }[]
}): SuratKeterangan {
  return {
    id: row.id,
    nomorSurat: row.nomorSurat,
    jenis: row.jenis,
    pejabatNama: row.pejabatNama,
    pejabatNip: row.pejabatNip,
    pejabatJabatan: row.pejabatJabatan,
    hariPeristiwa: row.hariPeristiwa ?? undefined,
    tanggalPeristiwa: row.tanggalPeristiwa
      ? toIsoDate(row.tanggalPeristiwa)
      : undefined,
    isiKeterangan: row.isiKeterangan,
    tempatSurat: row.tempatSurat,
    tanggalSurat: toIsoDate(row.tanggalSurat),
    daftarOrang: row.daftarOrang.map((o) => ({
      id: o.id,
      nama: o.nama,
      nip: o.nip,
      pangkatGolongan: o.pangkatGolongan,
      jabatan: o.jabatan,
    })),
  }
}

export async function listSuratKeterangan() {
  const rows = await prisma.suratKeterangan.findMany({
    include: { daftarOrang: true },
    orderBy: { createdAt: 'desc' },
  })
  return rows.map(mapRecord)
}

export async function createSuratKeterangan(data: Omit<SuratKeterangan, 'id'>) {
  const created = await prisma.suratKeterangan.create({
    data: {
      nomorSurat: data.nomorSurat,
      jenis: data.jenis,
      pejabatNama: data.pejabatNama,
      pejabatNip: data.pejabatNip,
      pejabatJabatan: data.pejabatJabatan,
      hariPeristiwa:
        data.jenis === 'PERISTIWA' ? data.hariPeristiwa || null : null,
      tanggalPeristiwa:
        data.jenis === 'PERISTIWA' && data.tanggalPeristiwa
          ? new Date(data.tanggalPeristiwa)
          : null,
      isiKeterangan: data.isiKeterangan,
      tempatSurat: data.tempatSurat,
      tanggalSurat: new Date(data.tanggalSurat),
      daftarOrang:
        data.jenis === 'SESEORANG'
          ? {
              create: data.daftarOrang.map((o) => ({
                nama: o.nama,
                nip: o.nip || '-',
                pangkatGolongan: o.pangkatGolongan || '-',
                jabatan: o.jabatan,
              })),
            }
          : undefined,
    },
    include: { daftarOrang: true },
  })
  return mapRecord(created)
}

export async function updateSuratKeterangan(
  id: string,
  data: Omit<SuratKeterangan, 'id'>
) {
  const updated = await prisma.suratKeterangan.update({
    where: { id },
    data: {
      nomorSurat: data.nomorSurat,
      jenis: data.jenis,
      pejabatNama: data.pejabatNama,
      pejabatNip: data.pejabatNip,
      pejabatJabatan: data.pejabatJabatan,
      hariPeristiwa:
        data.jenis === 'PERISTIWA' ? data.hariPeristiwa || null : null,
      tanggalPeristiwa:
        data.jenis === 'PERISTIWA' && data.tanggalPeristiwa
          ? new Date(data.tanggalPeristiwa)
          : null,
      isiKeterangan: data.isiKeterangan,
      tempatSurat: data.tempatSurat,
      tanggalSurat: new Date(data.tanggalSurat),
      daftarOrang: {
        deleteMany: {},
        create:
          data.jenis === 'SESEORANG'
            ? data.daftarOrang.map((o) => ({
                nama: o.nama,
                nip: o.nip || '-',
                pangkatGolongan: o.pangkatGolongan || '-',
                jabatan: o.jabatan,
              }))
            : [],
      },
    },
    include: { daftarOrang: true },
  })
  return mapRecord(updated)
}

export async function deleteSuratKeterangan(id: string) {
  await prisma.suratKeterangan.delete({ where: { id } })
}
