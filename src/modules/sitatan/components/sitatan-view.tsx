'use client'

import React, { useMemo, useState } from 'react'
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  History,
  Plus,
  Search,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  INITIAL_SURAT_KELUAR,
  JENIS_SURAT_OPTIONS,
  type SuratKeluarItem,
} from '../data/mock-surat-keluar'

type SortKey = 'jenisSurat' | 'naskahDinas' | 'nomor' | 'tanggalSort' | 'kepada'

export function SitatanView() {
  const [items, setItems] = useState<SuratKeluarItem[]>(INITIAL_SURAT_KELUAR)
  const [selectedTahun, setSelectedTahun] = useState<'2026' | '2027'>('2026')
  const [selectedJenis, setSelectedJenis] = useState('Semua jenis surat')
  const [searchQuery, setSearchQuery] = useState('')
  const [showBatal, setShowBatal] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey | null>(null)
  const [sortAsc, setSortAsc] = useState(true)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [formJenis, setFormJenis] = useState('Surat Dinas')
  const [formNaskah, setFormNaskah] = useState('')
  const [formNomor, setFormNomor] = useState('')
  const [formKepada, setFormKepada] = useState('')
  const [formStatus, setFormStatus] = useState<'aktif' | 'batal'>('aktif')
  const [formAlasanBatal, setFormAlasanBatal] = useState('')

  const filteredData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = items.filter((item) => {
      if (!showBatal && item.status === 'batal') return false
      if (item.tahun !== selectedTahun) return false
      if (selectedJenis !== 'Semua jenis surat' && item.jenisSurat !== selectedJenis) return false
      if (q) {
        const match =
          item.nomor.toLowerCase().includes(q) ||
          item.naskahDinas.toLowerCase().includes(q) ||
          item.kepada.toLowerCase().includes(q) ||
          item.jenisSurat.toLowerCase().includes(q) ||
          item.penginput.toLowerCase().includes(q) ||
          (item.alasanBatal?.toLowerCase().includes(q) ?? false)
        if (!match) return false
      }
      return true
    })

    if (!sortKey) return list
    return [...list].sort((a, b) => {
      const valA = a[sortKey].toLowerCase()
      const valB = b[sortKey].toLowerCase()
      return valA < valB ? (sortAsc ? -1 : 1) : valA > valB ? (sortAsc ? 1 : -1) : 0
    })
  }, [items, showBatal, selectedTahun, selectedJenis, searchQuery, sortKey, sortAsc])

  const totalItems = filteredData.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * pageSize
  const paginatedData = filteredData.slice(startIndex, startIndex + pageSize)

  function handleSort(key: SortKey) {
    if (sortKey === key) setSortAsc((prev) => !prev)
    else {
      setSortKey(key)
      setSortAsc(true)
    }
  }

  function handleCopyNomor(nomor: string) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(nomor)
    }
    toast.success(`Nomor surat "${nomor}" disalin.`)
  }

  function handleTambahSimulasi(e: React.FormEvent) {
    e.preventDefault()
    if (!formNaskah.trim()) {
      toast.error('Perihal / Naskah Dinas wajib diisi.')
      return
    }
    setItems((prev) => [
      {
        id: Date.now(),
        jenisSurat: formJenis,
        subJenis: formJenis === 'Surat Keputusan' ? 'Penetapan' : undefined,
        naskahDinas: formNaskah.trim(),
        nomor: formNomor.trim() || `B-0${prev.length + 1}/3218/UM.000/${selectedTahun}`,
        tanggal: `10 Desember ${selectedTahun}`,
        tanggalSort: `${selectedTahun}-12-10`,
        tahun: selectedTahun,
        penginput: 'admin3218',
        kepada: formKepada.trim() || '—',
        status: formStatus,
        alasanBatal: formStatus === 'batal' ? formAlasanBatal.trim() || 'dibatalkan' : undefined,
      },
      ...prev,
    ])
    if (formStatus === 'batal') setShowBatal(true)
    setFormNaskah('')
    setFormNomor('')
    setFormKepada('')
    setFormStatus('aktif')
    setFormAlasanBatal('')
    setIsModalOpen(false)
    setCurrentPage(1)
    toast.success('Draft tampilan surat keluar berhasil ditambahkan (mode UI).')
  }

  return (
    <div className="space-y-5">
      {/* Header Atas */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-100/80 text-amber-800">
              <FileText className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sitatan</h1>
          </div>
          <p className="text-xs leading-relaxed text-slate-500">
            Sistem Pencatatan Tata Naskah (Si Tatan) merupakan salah satu upaya dalam mendukung
            Reformasi Birokrasi BPS, dimana salah satu langkah implementasi RB yang disarankan oleh
            KemenPAN-RB di BPS adalah dengan mengarsipkan dokumen naskah dinas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#C86D1F] px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#B05D17]"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah</span>
        </button>
      </div>

      {/* Card Daftar Surat Keluar */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">Daftar Surat Keluar</h2>
          <p className="text-xs text-slate-500">
            Nomor resmi dibuat saat pertama kali disimpan. Nomor yang dibatalkan tetap tercatat.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <select
            value={selectedTahun}
            onChange={(e) => {
              setSelectedTahun(e.target.value as '2026' | '2027')
              setCurrentPage(1)
            }}
            aria-label="Filter Tahun"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="2026">2026</option>
            <option value="2027">2027</option>
          </select>

          <select
            value={selectedJenis}
            onChange={(e) => {
              setSelectedJenis(e.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter Jenis Surat"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
          >
            {JENIS_SURAT_OPTIONS.map((jenis) => (
              <option key={jenis} value={jenis}>
                {jenis}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Cari nomor, perihal, penerima..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        </div>

        {/* Checkbox Tampilkan Status Batal */}
        <div className="mt-3 mb-4 flex items-center">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 select-none">
            <input
              type="checkbox"
              checked={showBatal}
              onChange={(e) => {
                setShowBatal(e.target.checked)
                setCurrentPage(1)
              }}
              className="h-4 w-4 rounded border-amber-500 accent-[#C86D1F]"
            />
            <span>Tampilkan Status Batal</span>
          </label>
        </div>

        {/* Tabel Daftar Surat Keluar */}
        <div className="overflow-x-auto rounded-lg border border-slate-200/80">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-[#FDF3E7] text-[11px] font-semibold text-slate-800">
                <th className="w-12 px-3 py-3 text-center">NO.</th>
                <th className="min-w-[180px] px-3 py-3">
                  <button type="button" onClick={() => handleSort('jenisSurat')} className="inline-flex items-center gap-1 hover:text-amber-800">
                    <span>Jenis Surat</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-500" />
                  </button>
                </th>
                <th className="min-w-[290px] px-3 py-3">
                  <button type="button" onClick={() => handleSort('naskahDinas')} className="inline-flex items-center gap-1 hover:text-amber-800">
                    <span>Naskah Dinas</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-500" />
                  </button>
                </th>
                <th className="min-w-[175px] px-3 py-3">
                  <button type="button" onClick={() => handleSort('nomor')} className="inline-flex items-center gap-1 hover:text-amber-800">
                    <span>Nomor</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-500" />
                  </button>
                </th>
                <th className="min-w-[140px] px-3 py-3">
                  <button type="button" onClick={() => handleSort('tanggalSort')} className="inline-flex items-center gap-1 hover:text-amber-800">
                    <span>Tanggal</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-500" />
                  </button>
                </th>
                <th className="min-w-[170px] px-3 py-3">
                  <button type="button" onClick={() => handleSort('kepada')} className="inline-flex items-center gap-1 hover:text-amber-800">
                    <span>Kepada</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-500" />
                  </button>
                </th>
                <th className="w-24 px-3 py-3">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                    Tidak ada data surat keluar yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, idx) => (
                  <tr key={row.id} className="align-top transition-colors hover:bg-slate-50/80">
                    <td className="px-3 py-3.5 text-center text-slate-400">{startIndex + idx + 1}</td>

                    {/* Kolom Jenis Surat + SubJenis + Pill Dibatalkan */}
                    <td className="px-3 py-3.5 text-slate-800">
                      <div className="font-medium">{row.jenisSurat}</div>
                      {(row.subJenis || row.status === 'batal') && (
                        <div className="mt-1 flex flex-col items-start gap-1">
                          {row.subJenis && (
                            <span className="inline-block rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                              {row.subJenis}
                            </span>
                          )}
                          {row.status === 'batal' && (
                            <span className="inline-block rounded-full border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-700">
                              Dibatalkan
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Kolom Naskah Dinas + Badge Merah Batal + Keterangan Batal */}
                    <td className="px-3 py-3.5 leading-snug text-slate-800">
                      <div>{row.naskahDinas}</div>
                      {row.status === 'batal' && (
                        <div className="mt-1.5 flex flex-col items-start gap-0.5">
                          <span className="inline-block rounded bg-red-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                            Batal
                          </span>
                          {row.alasanBatal && (
                            <span className="text-[11px] text-slate-500">{row.alasanBatal}</span>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="px-3 py-3.5 font-medium text-slate-800">{row.nomor}</td>

                    <td className="px-3 py-3.5">
                      <div className="text-slate-800">{row.tanggal}</div>
                      <div className="mt-0.5 text-[11px] font-medium text-indigo-600">
                        ({row.penginput})
                      </div>
                    </td>

                    <td className="px-3 py-3.5 text-slate-700">{row.kepada}</td>

                    <td className="px-3 py-3.5">
                      <div className="flex flex-col items-start gap-1.5">
                        <div className="flex items-center gap-2">
                          {row.badgeKanan ? (
                            <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-600">
                              {row.badgeKanan}
                            </span>
                          ) : (
                            <button
                              type="button"
                              title="Unduh Dokumen"
                              onClick={() => toast.info(`Preview unduh naskah ${row.nomor} (mode UI)`)}
                              className="text-amber-600 hover:text-amber-800"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {row.hasHistory ? (
                            <button
                              type="button"
                              title="Buka Detail"
                              onClick={() => toast.info(`Detail surat ${row.nomor} (mode UI)`)}
                              className="text-amber-600 hover:text-amber-800"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              title="Salin Nomor Surat"
                              onClick={() => handleCopyNomor(row.nomor)}
                              className="text-slate-500 hover:text-slate-800"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        {row.hasHistory && (
                          <button
                            type="button"
                            title="Riwayat Perubahan"
                            onClick={() => toast.info(`Riwayat nomor ${row.nomor} (mode UI)`)}
                            className="text-slate-500 hover:text-slate-800"
                          >
                            <History className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-3 px-1 text-xs text-slate-600 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <span>Baris per halaman</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setCurrentPage(1)
            }}
            aria-label="Baris per halaman"
            className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none focus:border-amber-500"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span className="text-slate-500">
            {totalItems === 0 ? 0 : startIndex + 1}-{Math.min(startIndex + pageSize, totalItems)} dari{' '}
            {totalItems}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            aria-label="Halaman sebelumnya"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-1 font-medium text-slate-700">
            Halaman {safePage} dari {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Halaman berikutnya"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Modal Preview Tambah Surat Keluar */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Tambah Surat Keluar (Preview UI)</h3>
                <p className="text-xs text-slate-500">Simulasi tampilan input sebelum integrasi backend.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleTambahSimulasi} className="space-y-3.5 text-sm">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Jenis Surat</label>
                <select
                  value={formJenis}
                  onChange={(e) => setFormJenis(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-amber-500"
                >
                  {JENIS_SURAT_OPTIONS.filter((j) => j !== 'Semua jenis surat').map((jenis) => (
                    <option key={jenis} value={jenis}>
                      {jenis}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Naskah Dinas / Perihal *</label>
                <input
                  type="text"
                  required
                  value={formNaskah}
                  onChange={(e) => setFormNaskah(e.target.value)}
                  placeholder="Contoh: Petugas lapangan sensus (Buat cadangan)"
                  className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Nomor Surat (Opsional)</label>
                  <input
                    type="text"
                    value={formNomor}
                    onChange={(e) => setFormNomor(e.target.value)}
                    placeholder="Otomatis jika dikosongkan"
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Kepada / Tujuan</label>
                  <input
                    type="text"
                    value={formKepada}
                    onChange={(e) => setFormKepada(e.target.value)}
                    placeholder="Contoh: BPS Provinsi Jawa Barat"
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Status Surat</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as 'aktif' | 'batal')}
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-amber-500"
                  >
                    <option value="aktif">Aktif</option>
                    <option value="batal">Batal</option>
                  </select>
                </div>
                {formStatus === 'batal' && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Keterangan Batal</label>
                    <input
                      type="text"
                      value={formAlasanBatal}
                      onChange={(e) => setFormAlasanBatal(e.target.value)}
                      placeholder="Contoh: cadangan"
                      className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#C86D1F] px-4 py-2 text-xs font-medium text-white hover:bg-[#B05D17]"
                >
                  Simpan Tampilan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
