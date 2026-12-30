'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Plus,
  ScrollText,
  Search,
} from 'lucide-react'
import { toast } from 'sonner'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  INITIAL_SURAT_KELUAR,
  type SuratKeluarItem,
} from '@/modules/sitatan/data/mock-surat-keluar'
import { downloadSuratDocx } from '@/modules/sitatan/utils/generate-surat-docx'
import { SuratKeputusanModal } from './components/surat-keputusan-modal'

type SortKey = 'nomor' | 'naskahDinas' | 'tanggalSort' | 'kepada'
type JenisSkFilter = 'all' | 'Penetapan' | 'Perubahan'
const PAGE_SIZE = 10
const STORAGE_KEY = 'simarlin:surat-keputusan:items'
const DEFAULT_SK = INITIAL_SURAT_KELUAR.filter((i) => i.jenisSurat === 'Surat Keputusan')
export function SuratKeputusanPage() {
  const [items, setItems] = useState<SuratKeluarItem[]>(DEFAULT_SK)
  const [selectedTahun, setSelectedTahun] = useState(() =>
    String(new Date().getFullYear()),
  )
  const [jenisFilter, setJenisFilter] = useState<JenisSkFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showBatal, setShowBatal] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('tanggalSort')
  const [sortAsc, setSortAsc] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    try {
      const savedRaw = window.localStorage.getItem(STORAGE_KEY)
      if (!savedRaw) return
      const saved = JSON.parse(savedRaw) as SuratKeluarItem[]
      if (!Array.isArray(saved)) return
      const ids = new Set(DEFAULT_SK.map((d) => d.id))
      queueMicrotask(() => setItems([...saved.filter((x) => !ids.has(x.id)), ...DEFAULT_SK]))
    } catch {}
  }, [])

  const yearOptions = useMemo(() => {
    const cy = new Date().getFullYear()
    const set = new Set<string>([String(cy), String(cy + 1)])
    for (const item of items) set.add(item.tahun)
    return Array.from(set).sort((a, b) => b.localeCompare(a))
  }, [items])

  const yearItems = useMemo(
    () => items.filter((i) => i.tahun === selectedTahun),
    [items, selectedTahun],
  )

  const stats = useMemo(() => {
    let aktif = 0, penetapan = 0, perubahan = 0, batal = 0
    for (const i of yearItems) {
      if (i.status === 'batal') { batal += 1; continue }
      aktif += 1
      if (i.subJenis === 'Perubahan') perubahan += 1
      else penetapan += 1
    }
    return { aktif, penetapan, perubahan, batal }
  }, [yearItems])
  const sortedData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = yearItems.filter((item) => {
      if (!showBatal && item.status === 'batal') return false
      if (jenisFilter !== 'all') {
        const sub = item.subJenis === 'Perubahan' ? 'Perubahan' : 'Penetapan'
        if (sub !== jenisFilter) return false
      }
      if (!q) return true
      return (
        item.nomor.toLowerCase().includes(q) ||
        item.naskahDinas.toLowerCase().includes(q) ||
        item.kepada.toLowerCase().includes(q) ||
        item.penginput.toLowerCase().includes(q) ||
        (item.alasanBatal?.toLowerCase().includes(q) ?? false)
      )
    })
    return [...filtered].sort((a, b) => {
      const cmp = (a[sortKey] ?? '').toLowerCase().localeCompare((b[sortKey] ?? '').toLowerCase())
      return sortAsc ? cmp : -cmp
    })
  }, [yearItems, showBatal, jenisFilter, searchQuery, sortKey, sortAsc])

  const totalPages = Math.max(1, Math.ceil(sortedData.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedData = useMemo(
    () => sortedData.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [sortedData, safePage],
  )

  function handleSort(key: SortKey) {
    if (sortKey === key) setSortAsc((p) => !p)
    else { setSortKey(key); setSortAsc(key !== 'tanggalSort') }
  }
  function handleAddItem(newItem: SuratKeluarItem) {
    setItems((prev) => {
      const next = [newItem, ...prev]
      try {
        const ids = new Set(DEFAULT_SK.map((d) => d.id))
        const custom = next.filter((x) => !ids.has(x.id))
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(custom))
      } catch {}
      return next
    })
    setSelectedTahun(newItem.tahun)
    setJenisFilter('all')
    setCurrentPage(1)
  }

  async function handleDownloadDocx(item: SuratKeluarItem) {
    try {
      const kosong = !item.kepada || ['-', '—', 'ΓÇö'].includes(item.kepada)
      await downloadSuratDocx({
        jenisSurat: item.jenisSurat,
        nomor: item.nomor,
        perihal: item.naskahDinas,
        tanggal: item.tanggal,
        kepada: kosong ? 'Tujuan Terlampir' : item.kepada,
        nomor_sk: item.skData?.nomorSk,
        tahun_anggaran: item.skData?.tahunAnggaran,
        tentang: item.skData?.tentang ?? item.naskahDinas,
        tanggal_mulai: item.skData?.tanggalMulai,
        tanggal_selesai: item.skData?.tanggalSelesai,
        rincian_honor: item.skData?.rincianHonor,
        petugas: item.skData?.petugas,
      })
      toast.success(`Mengunduh dokumen: ${item.nomor}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunduh dokumen.')
    }
  }

  async function handleCopyNomor(nomor: string) {
    try {
      await navigator.clipboard.writeText(nomor)
      toast.success(`Nomor SK disalin: ${nomor}`)
    } catch {
      toast.error('Gagal menyalin nomor SK.')
    }
  }

  const cards = [
    {
      label: 'SK Aktif',
      value: stats.aktif,
      tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/10',
      active: jenisFilter === 'all' && !showBatal,
      onClick: () => { setJenisFilter('all'); setShowBatal(false); setCurrentPage(1) },
    },
    {
      label: 'Penetapan',
      value: stats.penetapan,
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
      active: jenisFilter === 'Penetapan',
      onClick: () => {
        setJenisFilter((p) => (p === 'Penetapan' ? 'all' : 'Penetapan'))
        setShowBatal(false); setCurrentPage(1)
      },
    },
    {
      label: 'Perubahan SK',
      value: stats.perubahan,
      tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
      active: jenisFilter === 'Perubahan',
      onClick: () => {
        setJenisFilter((p) => (p === 'Perubahan' ? 'all' : 'Perubahan'))
        setShowBatal(false); setCurrentPage(1)
      },
    },
    {
      label: 'Batal / Cadangan',
      value: stats.batal,
      tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/10',
      active: showBatal,
      onClick: () => { setShowBatal((p) => !p); setCurrentPage(1) },
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ScrollText className="size-5" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Surat Keputusan (SK)
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Kelola agenda penetapan dan perubahan Surat Keputusan terpisah dari Si Tatan.
          </p>
        </div>
        <Button type="button" className="cursor-pointer gap-2" onClick={() => setIsModalOpen(true)}>
          <Plus className="size-4" />
          <span>Tambah Surat Keputusan</span>
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={c.onClick}
            className={cn(
              'flex cursor-pointer items-center justify-between gap-3 rounded-xl border bg-card p-4 text-left shadow-sm transition-colors hover:border-primary/40 hover:bg-muted/40',
              c.active && 'border-primary/60 ring-1 ring-primary/20',
            )}
          >
            <div>
              <p className="text-xs text-muted-foreground">{c.label}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                {c.value}
              </p>
            </div>
            <div className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg', c.tone)}>
              <ScrollText className="size-5" />
            </div>
          </button>
        ))}
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Daftar Surat Keputusan</h2>
            <p className="text-xs text-muted-foreground">
              {sortedData.length} dokumen · Tersimpan di browser (localStorage)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 lg:w-64 lg:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }}
                placeholder="Cari nomor SK, tentang, penginput..."
                className="h-9 pl-9"
              />
            </div>
            <Select
              value={jenisFilter}
              onValueChange={(val: string | null) => {
                if (val === 'all' || val === 'Penetapan' || val === 'Perubahan') {
                  setJenisFilter(val); setCurrentPage(1)
                }
              }}
            >
              <SelectTrigger className="h-9 w-[135px]">
                <SelectValue placeholder="Jenis SK">
                  <span className="block min-w-0 flex-1 truncate text-left">
                    {jenisFilter === 'all' ? 'Semua Jenis' : jenisFilter}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Jenis</SelectItem>
                <SelectItem value="Penetapan">Penetapan</SelectItem>
                <SelectItem value="Perubahan">Perubahan</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={selectedTahun}
              onValueChange={(val: string | null) => {
                if (val) { setSelectedTahun(val); setCurrentPage(1) }
              }}
            >
              <SelectTrigger className="h-9 w-[92px]">
                <SelectValue placeholder="Tahun">
                  <span className="block min-w-0 flex-1 truncate text-left">{selectedTahun}</span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {yearOptions.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant={showBatal ? 'default' : 'outline'}
              size="sm"
              className="h-9 cursor-pointer"
              onClick={() => { setShowBatal((p) => !p); setCurrentPage(1) }}
            >
              {showBatal ? 'Sembunyikan Batal' : 'Tampilkan Batal'}
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="w-12 px-4 py-3 text-center">No</th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => handleSort('nomor')} className="inline-flex cursor-pointer items-center gap-1 hover:text-foreground">
                    Nomor SK <ArrowUpDown className="size-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">Jenis</th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => handleSort('naskahDinas')} className="inline-flex cursor-pointer items-center gap-1 hover:text-foreground">
                    Tentang / Naskah Dinas <ArrowUpDown className="size-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => handleSort('tanggalSort')} className="inline-flex cursor-pointer items-center gap-1 hover:text-foreground">
                    Tanggal <ArrowUpDown className="size-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => handleSort('kepada')} className="inline-flex cursor-pointer items-center gap-1 hover:text-foreground">
                    Pelaksana <ArrowUpDown className="size-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">Status</th>
                <th className="w-24 px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    Belum ada data Surat Keputusan untuk filter yang dipilih.
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, idx) => {
                  const isPerubahan = item.subJenis === 'Perubahan'
                  const isBatal = item.status === 'batal'
                  return (
                    <tr key={item.id} className={cn('transition-colors hover:bg-muted/30', isBatal && 'opacity-70')}>
                      <td className="px-4 py-3 text-center tabular-nums text-muted-foreground">
                        {(safePage - 1) * PAGE_SIZE + idx + 1}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-medium whitespace-nowrap text-foreground">
                        {item.nomor}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge variant="outline" className={cn(isPerubahan ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300')}>
                          {isPerubahan ? 'Perubahan' : 'Penetapan'}
                        </Badge>
                      </td>
                      <td className="max-w-[320px] px-4 py-3">
                        <p className={cn('text-foreground', isBatal && 'line-through')}>
                          {item.naskahDinas}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Penginput: {item.penginput}
                          {item.alasanBatal ? ` · Alasan batal: ${item.alasanBatal}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {item.tanggal}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {item.kepada}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge variant="outline" className={cn(isBatal ? 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300' : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300')}>
                          {isBatal ? 'Batal' : 'Aktif'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="inline-flex items-center justify-center gap-1">
                          <Button type="button" variant="ghost" size="icon" className="size-8 cursor-pointer" title="Salin Nomor SK" aria-label={`Salin nomor ${item.nomor}`} onClick={() => void handleCopyNomor(item.nomor)}>
                            <Copy className="size-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="icon" className="size-8 cursor-pointer text-primary hover:text-primary" title="Unduh Dokumen (.docx)" aria-label={`Unduh ${item.nomor}`} onClick={() => void handleDownloadDocx(item)}>
                            <Download className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
          <span>Halaman {safePage} dari {totalPages}</span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1 px-2.5"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="size-3.5" />
              Sebelumnya
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1 px-2.5"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              Berikutnya
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>
      <SuratKeputusanModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultTahun={selectedTahun}
        existingItems={items}
        onAddItem={handleAddItem}
      />
    </div>
  )
}
