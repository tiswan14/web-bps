import { Prisma } from '@/generated/prisma/client'
import { ApiError, requireApiUser } from '@/lib/api'
import { hasPermission, type Permission } from '@/lib/auth/permissions'
import { prisma } from '@/lib/prisma'
import type { SuratTugasFormInput } from '../types/surat-tugas.type'

type TransactionClient = Prisma.TransactionClient

export async function authorizeSuratTugas(
  permissions: Permission[],
) {
  const user = await requireApiUser()

  const allowed = permissions.some((permission) =>
    hasPermission(user.role, permission),
  )

  if (!allowed) {
    throw new ApiError(
      403,
      'FORBIDDEN',
      'Anda tidak memiliki akses untuk tindakan ini.',
    )
  }

  return user
}

export async function resolvePeserta(
  tx: TransactionClient,
  peserta: SuratTugasFormInput['peserta'],
) {
  const pegawaiIds = peserta
    .filter((item) => item.jenisPeserta === 'PEGAWAI')
    .map((item) => item.pegawaiId!)

  const mitraIds = peserta
    .filter((item) => item.jenisPeserta === 'MITRA')
    .map((item) => item.mitraId!)

  const uniqueIds = [...pegawaiIds, ...mitraIds]

  if (new Set(uniqueIds).size !== uniqueIds.length) {
    throw new ApiError(
      400,
      'DUPLICATE_PARTICIPANT',
      'Peserta tidak boleh dipilih lebih dari satu kali.',
    )
  }

  const [pegawai, mitra] = await Promise.all([
    tx.pegawai.findMany({
      where: {
        id: { in: pegawaiIds },
        aktif: true,
      },
      select: {
        id: true,
        nama: true,
      },
    }),
    tx.mitra.findMany({
      where: {
        id: { in: mitraIds },
      },
      select: {
        id: true,
        nama: true,
        kecamatan: true,
      },
    }),
  ])

  if (pegawai.length !== pegawaiIds.length) {
    throw new ApiError(
      400,
      'INVALID_EMPLOYEE',
      'Pegawai tidak ditemukan atau sudah tidak aktif.',
    )
  }

  if (mitra.length !== mitraIds.length) {
    throw new ApiError(
      400,
      'INVALID_PARTNER',
      'Mitra tidak ditemukan.',
    )
  }

  const pegawaiMap = new Map(
    pegawai.map((item) => [item.id, item]),
  )

  const mitraMap = new Map(
    mitra.map((item) => [item.id, item]),
  )

  return peserta.map((item) => {
    if (item.jenisPeserta === 'PEGAWAI') {
      const master = pegawaiMap.get(item.pegawaiId!)!

      return {
        jenisPeserta: item.jenisPeserta,
        pegawaiId: master.id,
        mitraId: null,
        nama: master.nama,
        asalKecamatan: null,
        jabatan: item.jabatan,
      }
    }

    const master = mitraMap.get(item.mitraId!)!

    return {
      jenisPeserta: item.jenisPeserta,
      pegawaiId: null,
      mitraId: master.id,
      nama: master.nama,
      asalKecamatan: master.kecamatan,
      jabatan: item.jabatan,
    }
  })
}

export function parseTanggal(value: string, label: string) {
  const date = new Date(`${value}T00:00:00.000Z`)

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new ApiError(
      400,
      'INVALID_DATE',
      `${label} tidak valid.`,
    )
  }

  return date
}
