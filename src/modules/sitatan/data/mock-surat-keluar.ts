export interface SuratKeluarItem {
  id: number
  jenisSurat: string
  subJenis?: string
  naskahDinas: string
  nomor: string
  tanggal: string
  tanggalSort: string
  tahun: string
  penginput: string
  kepada: string
  badgeKanan?: string
  hasHistory?: boolean
  status: 'aktif' | 'batal'
}

export const JENIS_SURAT_OPTIONS: string[] = [
  'Semua jenis surat',
  'Formulir Permintaan',
  'Surat Keputusan',
  'Surat Dinas',
  'Serah Terima BMN / Persediaan',
  'Laporan',
  'Surat Pengantar',
  'Surat Undangan Ekstern',
  'Surat Undangan Intern',
  'Surat Tugas',
  'Nota Dinas',
]

export const INITIAL_SURAT_KELUAR: SuratKeluarItem[] = [
  {
    id: 1,
    jenisSurat: 'Formulir Permintaan',
    naskahDinas: 'FP Pengadaan Keyboard+mouse',
    nomor: 'B-022/32100/PL.210/2026',
    tanggal: '9 Desember 2026',
    tanggalSort: '2026-12-09',
    tahun: '2026',
    penginput: 'ppk3210',
    kepada: 'Kepala BPS Kabupaten Majalengka',
    badgeKanan: 'BOS',
    status: 'aktif',
  },
  {
    id: 2,
    jenisSurat: 'Surat Keputusan',
    subJenis: 'Penetapan',
    naskahDinas: 'Petugas pendataan lapangan SPDT NTP dan Petugas pemeriksaan lapangan SPDT NTP',
    nomor: '017',
    tanggal: '6 Oktober 2026',
    tanggalSort: '2026-10-06',
    tahun: '2026',
    penginput: 'distribusi3210',
    kepada: '—',
    hasHistory: true,
    status: 'aktif',
  },
  {
    id: 3,
    jenisSurat: 'Surat Dinas',
    naskahDinas: 'test doang',
    nomor: 'B-021/32100/PK.240/2026',
    tanggal: '7 Desember 2026',
    tanggalSort: '2026-12-07',
    tahun: '2026',
    penginput: 'sosial3210',
    kepada: 'BPS Jabar',
    status: 'aktif',
  },
  {
    id: 4,
    jenisSurat: 'Surat Dinas',
    naskahDinas: 'Tes jadi 3200000 ?',
    nomor: 'B-020/3210/SS.021/2026',
    tanggal: '14 September 2026',
    tanggalSort: '2026-09-14',
    tahun: '2026',
    penginput: 'sosial3210',
    kepada: 'BPS Jabar',
    status: 'aktif',
  },
  {
    id: 5,
    jenisSurat: 'Surat Keputusan',
    subJenis: 'Penetapan',
    naskahDinas: 'Petugas Pendataan Lapangan Passenger Exit Survey (PES)',
    nomor: '016',
    tanggal: '7 Desember 2026',
    tanggalSort: '2026-12-07',
    tahun: '2026',
    penginput: 'distribusi3210',
    kepada: '—',
    hasHistory: true,
    status: 'aktif',
  },
  {
    id: 6,
    jenisSurat: 'Serah Terima BMN / Persediaan',
    naskahDinas: 'Serah Terima BMN Alat Bantu Uji Tumbuh / 3040103009',
    nomor: '019/3210/PL.613/2026',
    tanggal: '1 Januari 2026',
    tanggalSort: '2026-01-01',
    tahun: '2026',
    penginput: 'funny',
    kepada: '—',
    status: 'aktif',
  },
  {
    id: 7,
    jenisSurat: 'Laporan',
    naskahDinas: 'test doang',
    nomor: '002',
    tanggal: '4 Desember 2026',
    tanggalSort: '2026-12-04',
    tahun: '2026',
    penginput: 'distribusi3210',
    kepada: '—',
    status: 'aktif',
  },
  {
    id: 8,
    jenisSurat: 'Surat Pengantar',
    naskahDinas: 'test doang',
    nomor: '018/3210/DL.430/2026',
    tanggal: '4 Desember 2026',
    tanggalSort: '2026-12-04',
    tahun: '2026',
    penginput: 'sosial3210',
    kepada: 'BPS Jabar',
    status: 'aktif',
  },
  {
    id: 9,
    jenisSurat: 'Surat Undangan Ekstern',
    naskahDinas: 'test doang',
    nomor: 'B-017/3210/KS.200/2026',
    tanggal: '4 Desember 2026',
    tanggalSort: '2026-12-04',
    tahun: '2026',
    penginput: 'sosial3210',
    kepada: 'BPS Jabar',
    status: 'aktif',
  },
  {
    id: 10,
    jenisSurat: 'Surat Undangan Intern',
    naskahDinas: 'test doang',
    nomor: 'B-016/3210/DL.410/2026',
    tanggal: '4 Desember 2026',
    tanggalSort: '2026-12-04',
    tahun: '2026',
    penginput: 'sosial3210',
    kepada: 'BPS Jabar',
    status: 'aktif',
  },
  ...Array.from({ length: 22 }, (_, idx) => {
    const num = 11 + idx
    const jenisList = ['Surat Dinas', 'Surat Tugas', 'Nota Dinas', 'Surat Pengantar', 'Surat Undangan Intern']
    return {
      id: num,
      jenisSurat: jenisList[idx % jenisList.length],
      naskahDinas: `Arsip Naskah Dinas Kegiatan Statistik #${num}`,
      nomor: `B-0${Math.max(1, 15 - idx)}/3218/KS.100/2026`,
      tanggal: '1 Desember 2026',
      tanggalSort: '2026-12-01',
      tahun: '2026',
      penginput: 'admin3218',
      kepada: 'BPS Provinsi Jawa Barat',
      status: num === 15 || num === 24 ? ('batal' as const) : ('aktif' as const),
    }
  }),
]
