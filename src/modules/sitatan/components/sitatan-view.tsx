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
} from 'lucide-react'
import { toast } from 'sonner'
import {
  INITIAL_SURAT_KELUAR,
  JENIS_SURAT_OPTIONS,
  type SuratKeluarItem,
} from '../data/mock-surat-keluar'
import { TambahSuratModal } from './tambah-surat-modal'
import { downloadSuratDocx } from '../utils/generate-surat-docx'

type SortKey = 'jenisSurat' | 'naskahDinas' | 'nomor' | 'tanggalSort' | 'kepada'

export function SitatanView() {
  const [items, setItems] = useState<SuratKeluarItem[]>(INITIAL_SURAT_KELUAR)
  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear()
    return [String(currentYear), String(currentYear + 1)]
  }, [])
  const [selectedTahun, setSelectedTahun] = useState<string>(() =>
    String(new Date().getFullYear()),
  )
  const [selectedJenis, setSelectedJenis] = useState('Semua jenis surat')
  const [searchQuery, setSearchQuery] = useState('')
  const [showBatal, setShowBatal] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey | null>(null)
  const [sortAsc, setSortAsc] = useState(true)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)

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

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
              <FileText className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Sitatan</h1>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Sistem Pencatatan Tata Naskah (Si Tatan) merupakan salah satu upaya dalam mendukung
            Reformasi Birokrasi BPS, dimana salah satu langkah implementasi RB yang disarankan oleh
            KemenPAN-RB di BPS adalah dengan mengarsipkan dokumen naskah dinas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200/90 bg-card p-5 shadow-xs">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-foreground">Daftar Surat Keluar</h2>
          <p className="text-xs text-muted-foreground">
            Nomor resmi dibuat saat pertama kali disimpan. Nomor yang dibatalkan tetap tercatat.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <select
            value={selectedTahun}
            onChange={(e) => {
              setSelectedTahun(e.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter Tahun"
            className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground/90 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            {yearOptions.map((tahun) => (
              <option key={tahun} value={tahun}>
                {tahun}
              </option>
            ))}
          </select>

          <select
            value={selectedJenis}
            onChange={(e) => {
              setSelectedJenis(e.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter Jenis Surat"
            className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground/90 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            {JENIS_SURAT_OPTIONS.map((jenis) => (
              <option key={jenis} value={jenis}>
                {jenis}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Cari nomor, perihal, penerima..."
              className="h-10 w-full rounded-lg border border-border bg-card pr-3 pl-9 text-sm text-foreground/90 placeholder:text-slate-400 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="mt-3 mb-4 flex items-center">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground/90 select-none">
            <input
              type="checkbox"
              checked={showBatal}
              onChange={(e) => {
                setShowBatal(e.target.checked)
                setCurrentPage(1)
              }}
              className="h-4 w-4 rounded border-primary accent-primary"
            />
            <span>Tampilkan Status Batal</span>
          </label>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200/80">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-primary/15 bg-primary/10 text-[11px] font-semibold text-foreground">
                <th className="w-12 px-3 py-3 text-center">NO.</th>
                <th className="min-w-[180px] px-3 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('jenisSurat')}
                    className="inline-flex items-center gap-1 hover:text-primary"
                  >
                    <span>Jenis Surat</span>
                    <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                  </button>
                </th>
                <th className="min-w-[290px] px-3 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('naskahDinas')}
                    className="inline-flex items-center gap-1 hover:text-primary"
                  >
                    <span>Naskah Dinas</span>
                    <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                  </button>
                </th>
                <th className="min-w-[175px] px-3 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('nomor')}
                    className="inline-flex items-center gap-1 hover:text-primary"
                  >
                    <span>Nomor</span>
                    <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                  </button>
                </th>
                <th className="min-w-[140px] px-3 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('tanggalSort')}
                    className="inline-flex items-center gap-1 hover:text-primary"
                  >
                    <span>Tanggal</span>
                    <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                  </button>
                </th>
                <th className="min-w-[170px] px-3 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('kepada')}
                    className="inline-flex items-center gap-1 hover:text-primary"
                  >
                    <span>Kepada</span>
                    <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
                  </button>
                </th>
                <th className="w-24 px-3 py-3">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-card">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    Tidak ada data surat keluar yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, idx) => (
                  <tr key={row.id} className="align-top transition-colors hover:bg-muted/35">
                    <td className="px-3 py-3.5 text-center text-muted-foreground">{startIndex + idx + 1}</td>
                    <td className="px-3 py-3.5 text-foreground">
                      <div className="font-medium">{row.jenisSurat}</div>
                      {(row.subJenis || row.status === 'batal') && (
                        <div className="mt-1 flex flex-col items-start gap-1">
                          {row.subJenis && (
                            <span className="inline-block rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                              {row.subJenis}
                            </span>
                          )}
                          {row.status === 'batal' && (
                            <span className="inline-block rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-foreground/90">
                              Dibatalkan
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3.5 leading-snug text-foreground">
                      <div>{row.naskahDinas}</div>
                      {row.status === 'batal' && (
                        <div className="mt-1.5 flex flex-col items-start gap-0.5">
                          <span className="inline-block rounded bg-red-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                            Batal
                          </span>
                          {row.alasanBatal && (
                            <span className="text-[11px] text-muted-foreground">{row.alasanBatal}</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3.5 font-medium text-foreground">{row.nomor}</td>
                    <td className="px-3 py-3.5">
                      <div className="text-foreground">{row.tanggal}</div>
                      <div className="mt-0.5 text-[11px] font-medium text-primary">
                        ({row.penginput})
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-foreground/90">{row.kepada}</td>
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
  title="Unduh Dokumen (.docx)"
  onClick={() =>
    void downloadSuratDocx({
      ...(row.templateData ?? {}),
      jenisSurat: row.jenisSurat,
      nomor: row.nomor,
      perihal: row.naskahDinas,
      tanggal: row.tanggal,
      kepada: row.kepada === "-" ? "Tujuan Terlampir" : row.kepada,
    })
  }
  className="text-primary hover:text-primary/80"
>
  <Download className="h-3.5 w-3.5" />
</button>
                          )}
                          {row.hasHistory ? (
                            <button
                              type="button"
                              title="Buka Detail"
                              onClick={() => toast.info(`Detail surat ${row.nomor} (mode UI)`)}
                              className="text-primary hover:text-primary/80"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              title="Salin Nomor Surat"
                              onClick={() => handleCopyNomor(row.nomor)}
                              className="text-muted-foreground hover:text-slate-800"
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
                            className="text-muted-foreground hover:text-slate-800"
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

      <div className="flex flex-col items-center justify-between gap-3 px-1 text-xs text-muted-foreground sm:flex-row">
        <div className="flex items-center gap-2.5">
          <span>Baris per halaman</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setCurrentPage(1)
            }}
            aria-label="Baris per halaman"
            className="h-8 rounded-md border border-border bg-card px-2 text-xs text-foreground/90 outline-none focus:border-primary"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span className="text-muted-foreground">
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-1 font-medium text-foreground/90">
            Halaman {safePage} dari {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Halaman berikutnya"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <TambahSuratModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultTahun={selectedTahun}
        existingItems={items}
        nextSequence={Math.max(0, ...items.filter((i) => i.tahun === selectedTahun).map((i) => Number(i.nomor.match(/^(?:[A-Z]+-)?(\d+)/i)?.[1] ?? 0))) + 1}
        onAddItem={(newItem) => {
          setItems((prev) => [newItem, ...prev])
          setCurrentPage(1)
        }}
      />
    </div>
  )
}