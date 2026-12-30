import { prisma } from '@/lib/prisma'
import type { SuratPengantar } from '../types'

const suratPengantarInclude = {
  items: {
    orderBy: { createdAt: 'asc' as const },
  },
  SuratPengantarArsip: true,
}

function parseDateSafe(value: unknown): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value.trim())
    if (!Number.isNaN(parsed.getTime())) {
      return parsed
    }
  }
  return new Date()
}

function cleanStr(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value.trim() : fallback
}

type SuratPengantarRecord = Awaited<
  ReturnType<typeof prisma.suratPengantar.findMany<{ include: typeof suratPengantarInclude }>>
>[number]

function toDTO(record: SuratPengantarRecord): SuratPengantar & {
  status: string
  arsipPathname: string | null
  arsipFileName: string | null
  arsipUrl: string | null
  SuratPengantarArsip: {
    id: string
    pathname: string
    namaFile: string
    mimeType: string
    ukuran: number
    uploadedAt: string
  } | null
} {
  const arsip = record.SuratPengantarArsip ?? null
  const computedStatus =
    arsip || record.status === 'DIARSIPKAN' ? 'DIARSIPKAN' : 'DRAFT'

  return {
    id: record.id,
    nomorSurat: record.nomorSurat,
    tempatSurat: record.tempatSurat,
    tanggalSurat:
      record.tanggalSurat instanceof Date
        ? record.tanggalSurat.toISOString().slice(0, 10)
        : String(record.tanggalSurat).slice(0, 10),
    tujuan: record.tujuan,
    pengirimNama: record.pengirimNama,
    pengirimNip: record.pengirimNip,
    pengirimJabatan: record.pengirimJabatan,
    penerimaJabatan: record.penerimaJabatan,
    penerimaNama: record.penerimaNama,
    penerimaNip: record.penerimaNip ?? undefined,
    status: computedStatus,
    arsipPathname: arsip?.pathname ?? null,
    arsipFileName: arsip?.namaFile ?? null,
    arsipUrl: arsip ? `/api/surat-pengantar/${record.id}/arsip` : null,
    SuratPengantarArsip: arsip
      ? {
          id: arsip.id,
          pathname: arsip.pathname,
          namaFile: arsip.namaFile,
          mimeType: arsip.mimeType,
          ukuran: Number(arsip.ukuran),
          uploadedAt:
            arsip.uploadedAt instanceof Date
              ? arsip.uploadedAt.toISOString()
              : String(arsip.uploadedAt),
        }
      : null,
    items: (record.items ?? []).map((item) => ({
      id: item.id,
      naskah: item.naskah,
      banyaknya: item.banyaknya,
      keterangan: item.keterangan ?? '',
    })),
  }
}

function mapItemsInput(items: unknown) {
  if (!Array.isArray(items)) return []
  return (items as Array<Record<string, unknown> | null>)
    .map((item) => ({
      naskah: cleanStr(item?.naskah),
      banyaknya: cleanStr(item?.banyaknya),
      keterangan: cleanStr(item?.keterangan) || null,
    }))
    .filter((item) => item.naskah || item.banyaknya || item.keterangan)
}

export async function getAllSuratPengantar(): Promise<SuratPengantar[]> {
  const rows = await prisma.suratPengantar.findMany({
    include: suratPengantarInclude,
    orderBy: { createdAt: 'desc' },
  })
  return rows.map(toDTO)
}

export async function createSuratPengantar(
  input: Omit<SuratPengantar, 'id'>
): Promise<SuratPengantar> {
  const created = await prisma.suratPengantar.create({
    data: {
      nomorSurat: cleanStr(input.nomorSurat),
      tempatSurat: cleanStr(input.tempatSurat),
      tanggalSurat: parseDateSafe(input.tanggalSurat),
      tujuan: cleanStr(input.tujuan),
      pengirimNama: cleanStr(input.pengirimNama),
      pengirimNip: cleanStr(input.pengirimNip),
      pengirimJabatan: cleanStr(input.pengirimJabatan),
      penerimaJabatan: cleanStr(input.penerimaJabatan),
      penerimaNama: cleanStr(input.penerimaNama),
      penerimaNip: cleanStr(input.penerimaNip) || null,
      items: {
        create: mapItemsInput(input.items),
      },
    },
    include: suratPengantarInclude,
  })
  return toDTO(created)
}

export async function updateSuratPengantar(
  id: string,
  input: Omit<SuratPengantar, 'id'>
): Promise<SuratPengantar> {
  const mappedItems = mapItemsInput(input.items)

  const updated = await prisma.$transaction(async (tx) => {
    await tx.suratPengantarItem.deleteMany({
      where: { suratPengantarId: id },
    })

    return tx.suratPengantar.update({
      where: { id },
      data: {
        nomorSurat: cleanStr(input.nomorSurat),
        tempatSurat: cleanStr(input.tempatSurat),
        tanggalSurat: parseDateSafe(input.tanggalSurat),
        tujuan: cleanStr(input.tujuan),
        pengirimNama: cleanStr(input.pengirimNama),
        pengirimNip: cleanStr(input.pengirimNip),
        pengirimJabatan: cleanStr(input.pengirimJabatan),
        penerimaJabatan: cleanStr(input.penerimaJabatan),
        penerimaNama: cleanStr(input.penerimaNama),
        penerimaNip: cleanStr(input.penerimaNip) || null,
        ...(mappedItems.length > 0
          ? {
              items: {
                create: mappedItems,
              },
            }
          : {}),
      },
      include: suratPengantarInclude,
    })
  })

  return toDTO(updated)
}

export async function deleteSuratPengantar(id: string): Promise<void> {
  await prisma.suratPengantar.delete({ where: { id } })
}
