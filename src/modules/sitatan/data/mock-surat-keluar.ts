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
  alasanBatal?: string
  skData?: {
    nomorSk?: string
    tahunAnggaran?: string
    tentang?: string
    tanggalMulai?: string
    tanggalSelesai?: string
    rincianHonor?: Array<{ uraian: string; besaran: string; satuan: string }>
    petugas?: Array<{ no: string | number; nama: string; jabatan: string; status: string }>
  }
}

export const JENIS_SURAT_OPTIONS: string[] = [
  'Semua jenis surat',
  'Surat Keputusan',
  'Surat Perintah/Surat Tugas',
  'Surat Dinas',
  'Nota Dinas/Memorandum',
  'Surat Undangan Intern',
  'Surat Undangan Ekstern',
  'Surat Keterangan',
  'Surat Pengantar',
  'Laporan',
  'Formulir Permintaan',
  'Serah Terima BMN / Persediaan',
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
    naskahDinas: 'Petugas lapangan sensus (Buat cadangan)',
    nomor: '018',
    tanggal: '8 Desember 2026',
    tanggalSort: '2026-12-08',
    tahun: '2026',
    penginput: 'ppk3210',
    kepada: '—',
    hasHistory: true,
    status: 'batal',
    alasanBatal: 'cadangan',
  },
  {
    id: 3,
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
    id: 4,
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
    id: 5,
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
    id: 6,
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
    id: 7,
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
    id: 8,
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
    id: 9,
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
    id: 10,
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
    id: 11,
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
  {
    id: 12,
    jenisSurat: 'Nota Dinas/Memorandum',
    naskahDinas: 'Penyampaian Usulan Kebutuhan Belanja Operasional',
    nomor: 'B-015/3218/UM.010/2026',
    tanggal: '2 Desember 2026',
    tanggalSort: '2026-12-02',
    tahun: '2026',
    penginput: 'umum3218',
    kepada: 'Kepala BPS Kabupaten Pangandaran',
    status: 'aktif',
  },
  {
    id: 13,
    jenisSurat: 'Surat Keterangan',
    naskahDinas: 'Keterangan Pelaksanaan Kegiatan Pendataan Lapangan',
    nomor: 'B-014/3218/KS.020/2026',
    tanggal: '1 Desember 2026',
    tanggalSort: '2026-12-01',
    tahun: '2026',
    penginput: 'admin3218',
    kepada: '—',
    status: 'batal',
    alasanBatal: 'perubahan nomor agenda',
  },
  {
    id: 14,
    jenisSurat: 'Surat Perintah/Surat Tugas',
    naskahDinas: 'Surat Tugas Supervisi Lapangan Susenas Maret 2027',
    nomor: 'B-001/3218/SS.010/2027',
    tanggal: '5 Januari 2027',
    tanggalSort: '2027-01-05',
    tahun: '2027',
    penginput: 'sosial3218',
    kepada: 'Tim Statistik Sosial',
    status: 'aktif',
  },
]
