import 'dotenv/config'

import bcrypt from 'bcrypt'

import { prisma } from '../src/lib/prisma'

const pegawaiData = [
  {
    nipLama: '340015843',
    nipBaru: '197309061999031002',
    nik: '3278090609730005',
    nama: 'Yudi Muhammad Nur Rakhmatillah, S.IP',
    pangkat: 'Penata Tk.I',
    golongan: 'III/d',
    jabatan: 'Kepala Subbagian Umum',
    pendidikan: null,
  },
  {
    nipLama: '340014924',
    nipBaru: '197503271994031002',
    nik: '3207012703750001',
    nama: 'Mohamad Iin Musbihin, S.ST., S.Si., M.M.',
    pangkat: 'Pembina',
    golongan: 'IV/a',
    jabatan: 'Staf BPS Kabupaten/Kota',
    pendidikan: null,
  },
  {
    nipLama: '340014822',
    nipBaru: '197412131994031002',
    nik: '3207201312740001',
    nama: 'Jajang Sunandar, S.Sos, M.M.',
    pangkat: 'Penata Tk.I',
    golongan: 'III/d',
    jabatan: 'Statistisi Ahli Muda',
    pendidikan: null,
  },
  {
    nipLama: '340054933',
    nipBaru: '198610162011011008',
    nik: '3207091610860001',
    nama: 'Kosih Kosasih, S.Si.',
    pangkat: 'Penata Tk.I',
    golongan: 'III/d',
    jabatan: 'Statistisi Ahli Muda',
    pendidikan: null,
  },
  {
    nipLama: '340056710',
    nipBaru: '199108012014102001',
    nik: '3301164108910001',
    nama: 'Siti Susanti, SST',
    pangkat: 'Penata Tk.I',
    golongan: 'III/d',
    jabatan: 'Pranata Komputer Ahli Muda',
    pendidikan: null,
  },
  {
    nipLama: '340018115',
    nipBaru: '198207152006041005',
    nik: '3213191507820003',
    nama: 'Adhi Candra Maulana, S.Tr.Stat',
    pangkat: 'Penata Muda',
    golongan: 'III/b',
    jabatan: 'Pranata Komputer Ahli Pertama',
    pendidikan: null,
  },
  {
    nipLama: '340018526',
    nipBaru: '198208252006042017',
    nik: '1971056508820002',
    nama: 'Hary Augustina Sriwijayani, S.E.',
    pangkat: 'Penata Muda Tk.I',
    golongan: 'III/b',
    jabatan: 'Statistisi Ahli Pertama',
    pendidikan: null,
  },
  {
    nipLama: '340063545',
    nipBaru: '200301042024121001',
    nik: '1214060401030005',
    nama: 'Steven Navaldin Hondro, S.Tr. Stat.',
    pangkat: 'Penata Muda',
    golongan: 'III/a',
    jabatan: 'Statistisi Ahli Pertama',
    pendidikan: null,
  },
  {
    nipLama: '340055007',
    nipBaru: '198703292011011014',
    nik: '3207242903870001',
    nama: 'Zepi Akbar, A.Md.',
    pangkat: 'Penata',
    golongan: 'III/c',
    jabatan: 'Statistisi Mahir',
    pendidikan: null,
  },
  {
    nipLama: '340061275',
    nipBaru: '199708222022032018',
    nik: '1202156208970001',
    nama: 'Elsa Patrina Sinaga, A.Md.T',
    pangkat: 'Pengatur',
    golongan: 'II/c',
    jabatan: 'Statistisi Terampil',
    pendidikan: null,
  },
  {
    nipLama: '480115403',
    nipBaru: '196910021995031003',
    nik: '3207260210690002',
    nama: 'Nanang Karna',
    pangkat: 'Penata Muda Tk.I',
    golongan: 'III/b',
    jabatan: 'Staf BPS Kabupaten/Kota',
    pendidikan: null,
  },
  {
    nipLama: '340066387',
    nipBaru: '200307042026031001',
    nik: '3516080407030002',
    nama: 'Mukhamad Dinda Manis Yulianto, S.Tr.Stat.',
    pangkat: 'Penata Muda',
    golongan: 'III/a',
    jabatan: 'Staf BPS Kabupaten/Kota',
    pendidikan: null,
  },
  {
    nipLama: '340066252',
    nipBaru: '200110152026031001',
    nik: '3322191510010001',
    nama: 'Ghulam An-Nabalah Bani Syafii, S.Tr.Stat.',
    pangkat: 'Penata Muda',
    golongan: 'III/a',
    jabatan: 'Staf BPS Kabupaten/Kota',
    pendidikan: null,
  },
]

function getUsername(nama: string) {
  return nama
    .trim()
    .split(/\s+/)[0]
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

function normalize(value: string) {
  return value.replace(/\s+/g, ' ').trim()
}

async function main() {
  console.log('Memulai clean seed...')

  const adminPasswordHash = await bcrypt.hash('admin', 12)

  const accounts = await Promise.all(
    pegawaiData.map(async (pegawai) => {
      const username = getUsername(pegawai.nama)

      return {
        username,
        passwordHash: await bcrypt.hash(username, 12),
        email: `${username}@bps.go.id`,
        pegawai,
      }
    }),
  )

  await prisma.$transaction(
    async (tx) => {
      // Bersihkan data lama
      await tx.pegawai.deleteMany()
      await tx.user.deleteMany()

      console.log('Data lama berhasil dibersihkan')

      // Buat akun Admin
      await tx.user.create({
        data: {
          username: 'admin',
          email: 'admin@bps.go.id',
          passwordHash: adminPasswordHash,
          role: 'ADMIN',
          isActive: true,
        },
      })

      // Buat akun dan data pegawai
      for (const account of accounts) {
        const user = await tx.user.create({
          data: {
            username: account.username,
            email: account.email,
            passwordHash: account.passwordHash,
            role: 'PEGAWAI',
            isActive: true,
          },
        })

        await tx.pegawai.create({
          data: {
            ...account.pegawai,
            nama: normalize(account.pegawai.nama),
            pangkat: normalize(account.pegawai.pangkat),
            jabatan: normalize(account.pegawai.jabatan),
            pendidikan: account.pegawai.pendidikan,
            userId: user.id,
            aktif: true,
          },
        })
      }
    },
    {
      timeout: 30000,
    },
  )

  console.log('Clean seed berhasil!')
  console.log(`Total pegawai: ${pegawaiData.length}`)
  console.log('Total akun: 14')
  console.log('Akun admin: admin / admin')
}

main()
  .catch((error) => {
    console.error('Seed gagal:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
