import 'dotenv/config'

import { prisma } from '../src/lib/prisma'

const jenisDokumenData = [
  {
    kode: 'ST',
    nama: 'Surat Tugas',
    deskripsi: 'Dokumen penugasan pegawai atau mitra',
  },
  {
    kode: 'SP',
    nama: 'Surat Pernyataan',
    deskripsi: 'Dokumen pernyataan resmi',
  },
  {
    kode: 'SK',
    nama: 'Surat Keputusan',
    deskripsi: 'Dokumen keputusan resmi pimpinan',
  },
  {
    kode: 'BA',
    nama: 'Berita Acara',
    deskripsi: 'Dokumen berita acara kegiatan atau kejadian',
  },
  {
    kode: 'KEUANGAN',
    nama: 'Dokumen Keuangan',
    deskripsi: 'Dokumen administrasi dan pertanggungjawaban keuangan',
  },
  {
    kode: 'UMUM',
    nama: 'Dokumen Umum',
    deskripsi: 'Dokumen administrasi lainnya',
  },
]

async function main() {
  for (const item of jenisDokumenData) {
    await prisma.jenisDokumen.upsert({
      where: { kode: item.kode },
      update: {
        nama: item.nama,
        deskripsi: item.deskripsi,
      },
      create: item,
    })
  }

  console.log(`${jenisDokumenData.length} jenis dokumen berhasil dipastikan tersedia.`)
}

main()
  .catch((error) => {
    console.error('Seed jenis dokumen gagal:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
