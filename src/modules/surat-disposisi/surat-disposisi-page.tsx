'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Archive, ChevronDown, Forward, Inbox, Mail, Plus, RefreshCw, Search, Send, SlidersHorizontal, TriangleAlert, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { DataTable } from '@/components/shared/data-table/data-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getPegawai } from '@/modules/pegawai/services/pegawai.service'
import { getDisposisiColumns } from './components/disposisi-columns'
import { DisposisiFormDialog, type PresetSurat } from './components/disposisi-form-dialog'
import { SuratArsipDialog } from './components/surat-arsip-dialog'
import { getSuratColumns } from './components/surat-columns'
import { SuratDeleteDialog } from './components/surat-delete-dialog'
import { SuratDetailDialog } from './components/surat-detail-dialog'
import { SuratDisposisiFilters } from './components/surat-disposisi-filters'
import { SuratFormDialog } from './components/surat-form-dialog'
import { useDebouncedValue, useDisposisiList, useSuratList } from './hooks/use-surat-disposisi'
import { deleteDisposisi, deleteSurat, getSuratById, getSuratList } from './services/surat-disposisi.service'
import type { DisposisiListItem, JenisSurat, PegawaiRingkas, SifatSurat, SuratArsipFilter, SuratDisposisiTab, SuratListItem } from './types/surat-disposisi.type'

const TAB_ITEMS: { value: SuratDisposisiTab; label: string; icon: LucideIcon }[] = [
  { value: 'masuk', label: 'Surat Masuk', icon: Inbox },
  { value: 'keluar', label: 'Surat Keluar', icon: Send },
  { value: 'disposisi', label: 'Disposisi', icon: Forward },
]

type DeleteTarget = { kind: 'surat'; item: SuratListItem } | { kind: 'disposisi'; item: DisposisiListItem } | null

export function SuratDisposisiPage() {
  const [activeTab, setActiveTab] = useState<SuratDisposisiTab>('masuk')
  const [showFilters, setShowFilters] = useState(false)

  const [suratPage, setSuratPage] = useState(1)
  const [suratLimit, setSuratLimit] = useState(10)
  const [suratSearch, setSuratSearch] = useState('')
  const [sifatFilter, setSifatFilter] = useState<SifatSurat | undefined>()
  const [arsipFilter, setArsipFilter] = useState<SuratArsipFilter>('all')
  const [suratTahun, setSuratTahun] = useState<number | undefined>()
  const debouncedSuratSearch = useDebouncedValue(suratSearch)

  const [dispPage, setDispPage] = useState(1)
  const [dispLimit, setDispLimit] = useState(10)
  const [dispSearch, setDispSearch] = useState('')
  const [dispPegawaiId, setDispPegawaiId] = useState<string | undefined>()
  const [dispTahun, setDispTahun] = useState<number | undefined>()
  const debouncedDispSearch = useDebouncedValue(dispSearch)

  const [pegawaiOptions, setPegawaiOptions] = useState<PegawaiRingkas[]>([])
  const [suratOptions, setSuratOptions] = useState<SuratListItem[]>([])
  const [loadingOpts, setLoadingOpts] = useState(false)
  const [suratOptsRev, setSuratOptsRev] = useState(0)

  const [suratForm, setSuratForm] = useState<{ open: boolean; mode: 'create' | 'edit'; defaultJenis: JenisSurat; item: SuratListItem | null }>({ open: false, mode: 'create', defaultJenis: 'MASUK', item: null })
  const [dispForm, setDispForm] = useState<{ open: boolean; mode: 'create' | 'edit'; item: DisposisiListItem | null; presetSurat: PresetSurat | null }>({ open: false, mode: 'create', item: null, presetSurat: null })
  const [arsipTarget, setArsipTarget] = useState<SuratListItem | null>(null)
  const [detailSuratId, setDetailSuratId] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailRefreshKey, setDetailRefreshKey] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null)
  const [deleting, setDeleting] = useState(false)

  const isSuratTab = activeTab !== 'disposisi'
  const suratJenis: JenisSurat = activeTab === 'keluar' ? 'KELUAR' : 'MASUK'
  const suratList = useSuratList({ page: suratPage, limit: suratLimit, search: debouncedSuratSearch.trim() || undefined, jenis: suratJenis, sifat: sifatFilter, tahun: suratTahun, arsip: arsipFilter, enabled: isSuratTab })
  const dispList = useDisposisiList({ page: dispPage, limit: dispLimit, search: debouncedDispSearch.trim() || undefined, kepadaPegawaiId: dispPegawaiId, tahun: dispTahun, enabled: !isSuratTab })

  useEffect(() => {
    const c = new AbortController()
    async function loadPegawai() {
      try {
        const res = await getPegawai({ page: 1, limit: 100, signal: c.signal })
        if (c.signal.aborted) return
        setPegawaiOptions(res.data.filter((p) => p.aktif).map((p) => ({ id: p.id, nama: p.nama, jabatan: 'jabatan' in p && typeof p.jabatan === 'string' ? p.jabatan : null })).sort((a, b) => a.nama.localeCompare(b.nama)))
      } catch { /* ignored */ }
    }
    void loadPegawai()
    return () => c.abort()
  }, [])

  useEffect(() => {
    if (!dispForm.open) return
    const c = new AbortController()
    async function loadSurat() {
      setLoadingOpts(true)
      try {
        const res = await getSuratList({ page: 1, limit: 100 }, c.signal)
        if (!c.signal.aborted) setSuratOptions(res.items)
      } catch { /* ignored */ }
      finally { if (!c.signal.aborted) setLoadingOpts(false) }
    }
    void loadSurat()
    return () => c.abort()
  }, [dispForm.open, suratOptsRev])

  const { mutate: mutateSurat } = suratList
  const { mutate: mutateDisp } = dispList
  const refreshAll = useCallback(() => { mutateSurat(); mutateDisp(); setSuratOptsRev((v) => v + 1); setDetailRefreshKey((v) => v + 1) }, [mutateSurat, mutateDisp])

  const handleOpenDetail = useCallback((id: string) => { setDetailSuratId(id); setDetailOpen(true) }, [])
  const handleOpenEditSurat = useCallback((item: SuratListItem) => { setDetailOpen(false); setSuratForm({ open: true, mode: 'edit', defaultJenis: item.jenis, item }) }, [])
  const handleOpenDispFromSurat = useCallback((item: SuratListItem) => { setDispForm({ open: true, mode: 'create', item: null, presetSurat: { id: item.id, jenis: item.jenis, nomor: item.nomor, perihal: item.perihal } }) }, [])
  const handleOpenDeleteSurat = useCallback((item: SuratListItem) => { setDeleteTarget({ kind: 'surat', item }) }, [])
  const handleOpenEditDisp = useCallback((item: DisposisiListItem) => { setDispForm({ open: true, mode: 'edit', item, presetSurat: null }) }, [])
  const handleOpenDeleteDisp = useCallback((item: DisposisiListItem) => { setDeleteTarget({ kind: 'disposisi', item }) }, [])

  const suratColumns = useMemo(() => getSuratColumns({ jenis: suratJenis, page: suratPage, limit: suratLimit, onDetail: (i) => handleOpenDetail(i.id), onArsip: setArsipTarget, onDisposisi: handleOpenDispFromSurat, onEdit: handleOpenEditSurat, onDelete: handleOpenDeleteSurat }), [suratJenis, suratPage, suratLimit, handleOpenDetail, handleOpenDispFromSurat, handleOpenEditSurat, handleOpenDeleteSurat])
  const dispColumns = useMemo(() => getDisposisiColumns({ page: dispPage, limit: dispLimit, onOpenSurat: handleOpenDetail, onEdit: handleOpenEditDisp, onDelete: handleOpenDeleteDisp }), [dispPage, dispLimit, handleOpenDetail, handleOpenEditDisp, handleOpenDeleteDisp])

  async function handleArsipSuccess() {
    refreshAll()
    if (arsipTarget) {
      try { setArsipTarget(await getSuratById(arsipTarget.id)) } catch { /* ignored */ }
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      if (deleteTarget.kind === 'surat') {
        await deleteSurat(deleteTarget.item.id)
        if (detailSuratId === deleteTarget.item.id) setDetailOpen(false)
        toast.success('Data surat berhasil dihapus.')
      } else {
        await deleteDisposisi(deleteTarget.item.id)
        toast.success('Disposisi berhasil dihapus.')
      }
      setDeleteTarget(null)
      refreshAll()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus data.')
    } finally { setDeleting(false) }
  }

  const hasSuratFilter = Boolean(sifatFilter || arsipFilter !== 'all' || suratTahun)
  const hasDispFilter = Boolean(dispPegawaiId || dispTahun)
  const hasActiveFilter = isSuratTab ? hasSuratFilter : hasDispFilter
  const activeLoading = isSuratTab ? suratList.loading : dispList.loading
  const activeError = isSuratTab ? suratList.error : dispList.error
  const { summary } = suratList
  const badgeDisposisi = !isSuratTab && !hasDispFilter && !debouncedDispSearch.trim() ? dispList.pagination.total : summary.totalDisposisi

  const summaryCards = [
    { label: 'Surat Masuk', value: summary.masuk, icon: Inbox, tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/10', onClick: () => { setActiveTab('masuk'); setSuratPage(1); setSifatFilter(undefined); setArsipFilter('all') } },
    { label: 'Surat Keluar', value: summary.keluar, icon: Send, tone: 'text-violet-600 dark:text-violet-400 bg-violet-500/10', onClick: () => { setActiveTab('keluar'); setSuratPage(1); setSifatFilter(undefined); setArsipFilter('all') } },
    { label: 'Sifat Penting', value: summary.penting, icon: TriangleAlert, tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10', onClick: () => { if (!isSuratTab) setActiveTab('masuk'); setSifatFilter((p) => p === 'PENTING' ? undefined : 'PENTING'); setSuratPage(1); setShowFilters(true) } },
    { label: 'Belum Berarsip', value: summary.belumArsip, icon: Archive, tone: 'text-rose-600 dark:text-rose-400 bg-rose-500/10', onClick: () => { if (!isSuratTab) setActiveTab('masuk'); setArsipFilter((p) => p === 'belum' ? 'all' : 'belum'); setSuratPage(1); setShowFilters(true) } },
  ]

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='space-y-1'>
          <div className='flex items-center gap-2'><Mail className='size-5 text-primary' /><h1 className='text-2xl font-semibold tracking-tight'>Surat &amp; Disposisi</h1></div>
          <p className='text-sm text-muted-foreground'>Kelola agenda surat masuk, surat keluar, arsip dokumen, serta catatan disposisi pegawai.</p>
        </div>
        <Button className='cursor-pointer gap-2' onClick={() => isSuratTab ? setSuratForm({ open: true, mode: 'create', defaultJenis: suratJenis, item: null }) : setDispForm({ open: true, mode: 'create', item: null, presetSurat: null })}>
          <Plus className='size-4' />
          <span>{activeTab === 'masuk' ? 'Catat Surat Masuk' : activeTab === 'keluar' ? 'Catat Surat Keluar' : 'Tambah Disposisi'}</span>
        </Button>
      </div>
      <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
        {summaryCards.map((c) => (
          <button key={c.label} type='button' onClick={c.onClick} className='flex cursor-pointer items-center justify-between gap-3 rounded-xl border bg-card p-4 text-left shadow-sm transition-colors hover:border-primary/40 hover:bg-muted/40'>
            <div><p className='text-xs text-muted-foreground'>{c.label}</p><p className='mt-1 text-2xl font-semibold tabular-nums text-foreground'>{c.value}</p></div>
            <div className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg', c.tone)}><c.icon className='size-5' /></div>
          </button>
        ))}
      </div>
      <div role='tablist' aria-label='Kategori surat dan disposisi' className='inline-flex flex-wrap rounded-lg bg-muted p-1'>
        {TAB_ITEMS.map((tab) => {
          const count = tab.value === 'masuk' ? summary.masuk : tab.value === 'keluar' ? summary.keluar : badgeDisposisi
          return (
            <button key={tab.value} type='button' role='tab' aria-selected={activeTab === tab.value} onClick={() => { setActiveTab(tab.value); if (tab.value !== 'disposisi') setSuratPage(1); else setDispPage(1) }} className={cn('inline-flex cursor-pointer items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors', activeTab === tab.value ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
              <tab.icon className='size-4' /><span>{tab.label}</span><span className='rounded-full bg-muted-foreground/15 px-1.5 py-0.5 text-[11px] leading-none tabular-nums'>{count}</span>
            </button>
          )
        })}
      </div>
      <div className='rounded-xl border bg-card shadow-sm'>
        <div className='space-y-3 p-4'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
            <div className='relative min-w-0 flex-1'>
              <Search className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary' />
              <Input placeholder={isSuratTab ? 'Cari nomor surat, asal/tujuan, atau perihal...' : 'Cari instruksi, pegawai, nomor, atau perihal surat...'} value={isSuratTab ? suratSearch : dispSearch} onChange={(e) => { if (isSuratTab) { setSuratSearch(e.target.value); setSuratPage(1) } else { setDispSearch(e.target.value); setDispPage(1) } }} className='h-10 pl-9' />
            </div>
            <div className='flex shrink-0 items-center gap-2'>
              <Button type='button' variant='outline' onClick={() => setShowFilters((p) => !p)} className='h-9 cursor-pointer gap-2'><SlidersHorizontal className='size-4 text-primary' /><span>Filter</span>{hasActiveFilter && <span className='size-2 rounded-full bg-primary' />}<ChevronDown className={cn('size-4 transition-transform', showFilters && 'rotate-180')} /></Button>
              <Button type='button' variant='outline' onClick={refreshAll} disabled={activeLoading || deleting} className='h-9 cursor-pointer gap-2'><RefreshCw className={cn('size-4 text-primary', activeLoading && 'animate-spin')} /><span className='hidden sm:inline'>Muat ulang</span></Button>
            </div>
          </div>
          {showFilters && (
            <div className='border-t pt-3'>
              <SuratDisposisiFilters mode={isSuratTab ? 'surat' : 'disposisi'} sifat={sifatFilter} arsip={arsipFilter} tahun={isSuratTab ? suratTahun : dispTahun} pegawaiId={dispPegawaiId} pegawaiOptions={pegawaiOptions} hasActiveFilter={hasActiveFilter} onSifatChange={(v) => { setSifatFilter(v); setSuratPage(1) }} onArsipChange={(v) => { setArsipFilter(v); setSuratPage(1) }} onTahunChange={(v) => { if (isSuratTab) { setSuratTahun(v); setSuratPage(1) } else { setDispTahun(v); setDispPage(1) } }} onPegawaiIdChange={(v) => { setDispPegawaiId(v); setDispPage(1) }} onReset={() => { if (isSuratTab) { setSifatFilter(undefined); setArsipFilter('all'); setSuratTahun(undefined); setSuratPage(1) } else { setDispPegawaiId(undefined); setDispTahun(undefined); setDispPage(1) } }} />
            </div>
          )}
          {activeError && <div className='rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive'>{activeError}</div>}
        </div>
        <div className='border-t'>
          {isSuratTab ? (
            <DataTable columns={suratColumns} data={suratList.items} loading={suratList.loading} emptyMessage={activeTab === 'masuk' ? 'Belum ada data surat masuk' : 'Belum ada data surat keluar'} loadingMessage='Memuat data surat...' page={suratList.pagination.page} limit={suratList.pagination.limit} total={suratList.pagination.total} totalPages={suratList.pagination.totalPages} onPageChange={setSuratPage} onLimitChange={(l) => { setSuratLimit(l); setSuratPage(1) }} />
          ) : (
            <DataTable columns={dispColumns} data={dispList.items} loading={dispList.loading} emptyMessage='Belum ada catatan disposisi' loadingMessage='Memuat data disposisi...' page={dispList.pagination.page} limit={dispList.pagination.limit} total={dispList.pagination.total} totalPages={dispList.pagination.totalPages} onPageChange={setDispPage} onLimitChange={(l) => { setDispLimit(l); setDispPage(1) }} />
          )}
        </div>
      </div>
      <SuratFormDialog open={suratForm.open} mode={suratForm.mode} defaultJenis={suratForm.defaultJenis} item={suratForm.item} onOpenChange={(open) => setSuratForm((p) => ({ ...p, open }))} onSuccess={refreshAll} />
      <DisposisiFormDialog open={dispForm.open} mode={dispForm.mode} item={dispForm.item} presetSurat={dispForm.presetSurat} suratOptions={suratOptions} pegawaiOptions={pegawaiOptions} loadingOptions={loadingOpts} onOpenChange={(open) => setDispForm((p) => ({ ...p, open }))} onSuccess={refreshAll} />
      <SuratArsipDialog open={Boolean(arsipTarget)} item={arsipTarget} onOpenChange={(open) => { if (!open) setArsipTarget(null) }} onSuccess={() => void handleArsipSuccess()} />
      <SuratDetailDialog open={detailOpen} suratId={detailSuratId} refreshKey={detailRefreshKey} onOpenChange={setDetailOpen} onArsip={setArsipTarget} onEdit={handleOpenEditSurat} onAddDisposisi={handleOpenDispFromSurat} />
      <SuratDeleteDialog open={Boolean(deleteTarget)} title={deleteTarget?.kind === 'disposisi' ? 'Hapus Catatan Disposisi?' : 'Hapus Data Surat?'} description={deleteTarget?.kind === 'disposisi' ? 'Catatan disposisi ini akan dihapus permanen.' : 'Data surat beserta file arsipnya akan dihapus permanen. Surat yang masih memiliki disposisi tidak dapat dihapus.'} label={deleteTarget ? (deleteTarget.kind === 'surat' ? deleteTarget.item.nomor : deleteTarget.item.surat.nomor) : ''} sublabel={deleteTarget ? (deleteTarget.kind === 'surat' ? deleteTarget.item.perihal : `${deleteTarget.item.kepada.nama} — ${deleteTarget.item.instruksi}`) : ''} deleting={deleting} onOpenChange={(open) => { if (!open && !deleting) setDeleteTarget(null) }} onConfirm={() => void handleConfirmDelete()} />
    </div>
  )
}
