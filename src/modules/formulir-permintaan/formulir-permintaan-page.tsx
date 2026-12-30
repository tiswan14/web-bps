'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ListChecks,
  Plus,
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
import { INITIAL_SURAT_KELUAR } from '@/modules/sitatan/data/mock-surat-keluar'
import { downloadSuratDocx } from '@/modules/sitatan/utils/generate-surat-docx'
import {
  FormulirPermintaanModal,
  type FormulirPermintaanItem,
} from './components/formulir-permintaan-modal'

type SortKey = 'nomor' | 'naskahDinas' | 'tanggalSort' | 'kepada'
type FilterMode = 'all' | 'esign' | 'sisip'

const PAGE_SIZE = 10
const STORAGE_KEY = 'simarlin:formulir-permintaan:items'
const DEFAULT_FP: FormulirPermintaanItem[] = INITIAL_SURAT_KELUAR.filter(
  (i) => i.jenisSurat === 'Formulir Permintaan',
)

function isItemSisip(item: FormulirPermintaanItem): boolean {
  return Boolean(item.isSisip) || /^(?:[A-Z]+-)?\d+\.\d+\//.test(item.nomor)
}

function getKodeKlasifikasi(item: FormulirPermintaanItem): string {
  if (item.kodeKlasifikasi) return item.kodeKlasifikasi
  const parts = item.nomor.split('/')
  return parts.length >= 4 ? parts[2] : '-'
}

function getSifatCode(nomor: string): string {
  const m = nomor.match(/^(SR|B|T|R)-/)
  return m ? m[1] : 'B'
}
export function FormulirPermintaanPage() {
  const [items, setItems] = useState<FormulirPermintaanItem[]>(DEFAULT_FP)
  const [selectedTahun, setSelectedTahun] = useState(() =>
    String(new Date().getFullYear()),
  )
  const [filterMode, setFilterMode] = useState<FilterMode>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showBatal, setShowBatal] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('tanggalSort')
  const [sortAsc, setSortAsc] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const saved = JSON.parse(raw) as FormulirPermintaanItem[]
      if (!Array.isArray(saved)) return
      const ids = new Set(DEFAULT_FP.map((d) => d.id))
      queueMicrotask(() => setItems([...saved.filter((x) => !ids.has(x.id)), ...DEFAULT_FP]))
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
    let aktif = 0, esign = 0, sisip = 0, batal = 0
    for (const i of yearItems) {
      if (i.status === 'batal') { batal += 1; continue }
      aktif += 1
      if (i.useEsign) esign += 1
      if (isItemSisip(i)) sisip += 1
    }
    return { aktif, esign, sisip, batal }
  }, [yearItems])

  const sortedData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = yearItems.filter((item) => {
      if (!showBatal && item.status === 'batal') return false
      if (filterMode === 'esign' && !item.useEsign) return false
      if (filterMode === 'sisip' && !isItemSisip(item)) return false
      if (!q) return true
      return (
        item.nomor.toLowerCase().includes(q) ||
        item.naskahDinas.toLowerCase().includes(q) ||
        item.kepada.toLowerCase().includes(q) ||
        item.penginput.toLowerCase().includes(q) ||
        getKodeKlasifikasi(item).toLowerCase().includes(q) ||
        (item.badgeKanan?.toLowerCase().includes(q) ?? false) ||
        (item.isiSurat?.toLowerCase().includes(q) ?? false) ||
        (item.catatan?.toLowerCase().includes(q) ?? false) ||
        (item.alasanBatal?.toLowerCase().includes(q) ?? false)
      )
    })
    return [...filtered].sort((a, b) => {
      const cmp = (a[sortKey] ?? '').toLowerCase().localeCompare((b[sortKey] ?? '').toLowerCase())
      return sortAsc ? cmp : -cmp
    })
  }, [yearItems, showBatal, filterMode, searchQuery, sortKey, sortAsc])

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
  function handleAddItem(newItem: FormulirPermintaanItem) {
    setItems((prev) => {
      const next = [newItem, ...prev]
      try {
        const ids = new Set(DEFAULT_FP.map((d) => d.id))
        const custom = next.filter((x) => !ids.has(x.id))
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(custom))
      } catch {}
      return next
    })
    setSelectedTahun(newItem.tahun)
    setFilterMode('all')
    setCurrentPage(1)
  }

  async function handleDownloadDocx(item: FormulirPermintaanItem) {
    try {
      const kosong = !item.kepada || item.kepada === '-' || item.kepada === '\u2014'
      await downloadSuratDocx({
        jenisSurat: item.jenisSurat,
        nomor: item.nomor,
        sifat: getSifatCode(item.nomor),
        perihal: item.naskahDinas,
        tanggal: item.tanggal,
        kepada: kosong ? 'Tujuan Terlampir' : item.kepada,
        isiSurat: item.isiSurat,
        catatan: item.catatan,
        useEsign: item.useEsign,
      })
      toast.success(`Mengunduh dokumen: ${item.nomor}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunduh dokumen.')
    }
  }

  async function handleCopyNomor(nomor: string) {
    try {
      await navigator.clipboard.writeText(nomor)
      toast.success(`Nomor formulir disalin: ${nomor}`)
    } catch {
      toast.error('Gagal menyalin nomor formulir.')
    }
  }
  const cards = [
    {
      label: 'Permintaan Aktif',
      value: stats.aktif,
      tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/10',
      active: filterMode === 'all' && !showBatal,
      onClick: () => { setFilterMode('all'); setShowBatal(false); setCurrentPage(1) },
    },
    {
      label: 'Dengan e-Sign',
      value: stats.esign,
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
      active: filterMode === 'esign' && !showBatal,
      onClick: () => {
        setFilterMode((p) => (p === 'esign' ? 'all' : 'esign'))
        setShowBatal(false); setCurrentPage(1)
      },
    },
    {
      label: 'Surat Sisip',
      value: stats.sisip,
      tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
      active: filterMode === 'sisip' && !showBatal,
      onClick: () => {
        setFilterMode((p) => (p === 'sisip' ? 'all' : 'sisip'))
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
              <ListChecks className="size-5" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Formulir Permintaan
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Kelola agenda Formulir Permintaan terpisah dari Si Tatan.
          </p>
        </div>
        <Button type="button" className="cursor-pointer gap-2" onClick={() => setIsModalOpen(true)}>
          <Plus className="size-4" />
          <span>Tambah Permintaan</span>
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
              <ListChecks className="size-5" />
            </div>
          </button>
        ))}
      </div>
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Daftar Formulir Permintaan</h2>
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
                placeholder="Cari nomor, uraian, kepada..."
                className="h-9 pl-9"
              />
            </div>
            <Select
              value={filterMode}
              onValueChange={(val: string | null) => {
                if (val === 'all' || val === 'esign' || val === 'sisip') {
                  setFilterMode(val); setCurrentPage(1)
                }
              }}
            >
              <SelectTrigger className="h-9 w-[160px]">
                <SelectValue placeholder="Filter">
                  <span className="block min-w-0 flex-1 truncate text-left">
                    {filterMode === 'all' ? 'Semua Permintaan' : filterMode === 'esign' ? 'Dengan e-Sign' : 'Surat Sisip'}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Permintaan</SelectItem>
                <SelectItem value="esign">Dengan e-Sign</SelectItem>
                <SelectItem value="sisip">Surat Sisip</SelectItem>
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
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="w-12 px-4 py-3 text-center">No</th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => handleSort('nomor')} className="inline-flex cursor-pointer items-center gap-1 hover:text-foreground">
                    Nomor Surat <ArrowUpDown className="size-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">Klasifikasi</th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => handleSort('naskahDinas')} className="inline-flex cursor-pointer items-center gap-1 hover:text-foreground">
                    Uraian / Kebutuhan <ArrowUpDown className="size-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => handleSort('tanggalSort')} className="inline-flex cursor-pointer items-center gap-1 hover:text-foreground">
                    Tanggal <ArrowUpDown className="size-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => handleSort('kepada')} className="inline-flex cursor-pointer items-center gap-1 hover:text-foreground">
                    Kepada <ArrowUpDown className="size-3.5" />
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
                    Belum ada data Formulir Permintaan untuk filter yang dipilih.
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, idx) => {
                  const sisip = isItemSisip(item)
                  const isBatal = item.status === 'batal'
                  return (
                    <tr key={item.id} className={cn('transition-colors hover:bg-muted/30', isBatal && 'opacity-70')}>
                      <td className="px-4 py-3 text-center tabular-nums text-muted-foreground">
                        {(safePage - 1) * PAGE_SIZE + idx + 1}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-medium whitespace-nowrap text-foreground">
                        <div className="flex items-center gap-1.5">
                          <span>{item.nomor}</span>
                          {sisip && (
                            <Badge variant="outline" className="border-amber-500/40 bg-amber-500/15 text-[10px] text-amber-700 dark:text-amber-300">
                              Sisip
                            </Badge>
                          )}
                          {item.badgeKanan && (
                            <Badge variant="outline" className="border-sky-500/40 bg-sky-500/15 text-[10px] text-sky-700 dark:text-sky-300">
                              {item.badgeKanan}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge variant="outline" className="font-mono text-xs border-primary/30 text-primary">
                          {getKodeKlasifikasi(item)}
                        </Badge>
                      </td>
                      <td className="max-w-[320px] px-4 py-3">
                        <p className={cn('text-foreground', isBatal && 'line-through')}>
                          {item.naskahDinas}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>Penginput: {item.penginput}</span>
                          {item.useEsign && (
                            <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/15 text-[10px] text-emerald-700 dark:text-emerald-300">
                              e-Sign
                            </Badge>
                          )}
                          {item.catatan && <span>· Catatan: {item.catatan}</span>}
                          {item.alasanBatal && <span>· Alasan batal: {item.alasanBatal}</span>}
                        </div>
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
                          <Button type="button" variant="ghost" size="icon" className="size-8 cursor-pointer" title="Salin Nomor Formulir" aria-label={`Salin nomor ${item.nomor}`} onClick={() => void handleCopyNomor(item.nomor)}>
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
      <FormulirPermintaanModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultTahun={selectedTahun}
        existingItems={items}
        onAddItem={handleAddItem}
      />
    </div>
  )
}
