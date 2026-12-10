'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Building2,
  ChevronDown,
  Plane,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'

import { UnderDevelopment } from '@/components/shared/under-development'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import { DaftarPengeluaranRiilArsipDialog } from './components/daftar-pengeluaran-riil-arsip-dialog'
import { DaftarPengeluaranRiilDeleteDialog } from './components/daftar-pengeluaran-riil-delete-dialog'
import { DaftarPengeluaranRiilFilters } from './components/daftar-pengeluaran-riil-filters'
import { DaftarPengeluaranRiilFormDialog } from './components/daftar-pengeluaran-riil-form-dialog'
import { DaftarPengeluaranRiilTable } from './components/daftar-pengeluaran-riil-table'
import { useDaftarPengeluaranRiil } from './hooks/use-daftar-pengeluaran-riil'
import { useFormOptions } from './hooks/use-form-options'
import type { DaftarPengeluaranRiilFormValues } from './schemas/daftar-pengeluaran-riil.schema'
import { getDaftarPengeluaranRiilDocumentUrl } from './services/daftar-pengeluaran-riil.service'
import type { DaftarPengeluaranRiilListItem } from './types/daftar-pengeluaran-riil.type'

type JenisTab = 'dalam-kota' | 'luar-kota'

const TAB_ITEMS: { value: JenisTab; label: string; icon: LucideIcon }[] = [
  { value: 'dalam-kota', label: 'Dalam Kota', icon: Building2 },
  { value: 'luar-kota', label: 'Luar Kota', icon: Plane },
]

type FormDialogState =
  | { open: false }
  | { open: true; mode: 'create' }
  | { open: true; mode: 'edit'; item: DaftarPengeluaranRiilListItem }

export function DaftarPengeluaranRiilPage() {
  const {
    data,
    loading,
    error: fetchError,
    saving,
    deleting,
    page,
    limit,
    total,
    totalPages,
    search,
    status,
    pegawaiId,
    hasActiveFilter,
    setPage,
    setLimit,
    setSearch,
    setStatus,
    setPegawaiId,
    resetFilters,
    mutate,
    createItem,
    updateItem,
    deleteItem,
  } = useDaftarPengeluaranRiil()

  const {
    pegawaiOptions,
    ppkOptions,
    loading: optionsLoading,
    error: optionsError,
  } = useFormOptions()

  const [formDialog, setFormDialog] = useState<FormDialogState>({ open: false })
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] =
    useState<DaftarPengeluaranRiilListItem | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [activeTab, setActiveTab] = useState<JenisTab>('dalam-kota')
  const [arsipDialogOpen, setArsipDialogOpen] = useState(false)
  const [selectedArsipItem, setSelectedArsipItem] =
    useState<DaftarPengeluaranRiilListItem | null>(null)

  useEffect(() => {
    if (fetchError) toast.error(fetchError)
  }, [fetchError])

  // Handler dibuat stabil agar kolom tabel tidak dibangun ulang setiap render.
  const handleEdit = useCallback((item: DaftarPengeluaranRiilListItem) => {
    setFormError(null)
    setFormDialog({ open: true, mode: 'edit', item })
  }, [])

  const handleDownload = useCallback((item: DaftarPengeluaranRiilListItem) => {
    window.open(getDaftarPengeluaranRiilDocumentUrl(item.id), '_blank')
  }, [])

  const handleDelete = useCallback((item: DaftarPengeluaranRiilListItem) => {
    setDeleteTarget(item)
  }, [])

  const handleArsip = useCallback((item: DaftarPengeluaranRiilListItem) => {
    setSelectedArsipItem(item)
    setArsipDialogOpen(true)
  }, [])

  function handleOpenCreate() {
    setFormError(null)
    setFormDialog({ open: true, mode: 'create' })
  }

  function handleFormOpenChange(open: boolean) {
    if (!open) setFormDialog({ open: false })
  }

  async function handleSubmitForm(values: DaftarPengeluaranRiilFormValues) {
    if (!formDialog.open) return

    setFormError(null)

    try {
      if (formDialog.mode === 'edit') {
        await updateItem(formDialog.item.id, values)
        toast.success('Daftar pengeluaran riil berhasil diperbarui.')
      } else {
        await createItem(values)
        toast.success('Daftar pengeluaran riil berhasil dibuat.')
      }

      setFormDialog({ open: false })
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Terjadi kesalahan.',
      )
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return

    try {
      await deleteItem(deleteTarget.id)

      toast.success('Daftar pengeluaran riil berhasil dihapus.')
      setDeleteTarget(null)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat menghapus data.',
      )
    }
  }

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='space-y-1'>
          <div className='flex items-center gap-2'>
            <ReceiptText className='size-5 text-primary' />
            <h1 className='text-2xl font-semibold tracking-tight'>
              Pengeluaran Riil
            </h1>
          </div>
          <p className='text-sm text-muted-foreground'>
            Kelola daftar pengeluaran riil biaya transport perjalanan dinas
            dalam kota.
          </p>
        </div>

        {activeTab === 'dalam-kota' && (
          <Button onClick={handleOpenCreate} className='cursor-pointer'>
            <Plus className='mr-2 size-4' />
            Buat Daftar Pengeluaran
          </Button>
        )}
      </div>

      <div
        role='tablist'
        aria-label='Jenis perjalanan dinas'
        className='inline-flex rounded-lg bg-muted p-1'
      >
        {TAB_ITEMS.map((tab) => (
          <button
            key={tab.value}
            type='button'
            role='tab'
            aria-selected={activeTab === tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors',
              activeTab === tab.value
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <tab.icon className='size-4' />
            {tab.label}
          </button>
        ))}
      </div>

      <div
        className={cn(
          'rounded-xl border bg-card shadow-sm',
          activeTab !== 'dalam-kota' && 'hidden',
        )}
      >
        <div className='space-y-3 p-4'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
            <div className='relative min-w-0 flex-1'>
              <Search className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary' />
              <Input
                placeholder='Cari nomor SPD, nama, atau NIP pelaksana...'
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className='h-10 pl-9'
              />
            </div>

            <div className='flex shrink-0 items-center gap-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() => setShowFilters((prev) => !prev)}
                className='h-9 cursor-pointer gap-2'
              >
                <SlidersHorizontal className='size-4 text-primary' />
                Filter
                {hasActiveFilter && (
                  <span className='size-2 rounded-full bg-primary' />
                )}
                <ChevronDown
                  className={cn(
                    'size-4 transition-transform',
                    showFilters && 'rotate-180',
                  )}
                />
              </Button>

              <Button
                type='button'
                variant='outline'
                onClick={mutate}
                disabled={loading || deleting}
                className='h-9 cursor-pointer gap-2'
              >
                <RefreshCw
                  className={cn('size-4 text-primary', loading && 'animate-spin')}
                />
                <span className='hidden sm:inline'>Muat ulang</span>
              </Button>
            </div>
          </div>

          {showFilters && (
            <div className='border-t pt-3'>
              <DaftarPengeluaranRiilFilters
                status={status}
                pegawaiId={pegawaiId}
                pegawaiOptions={pegawaiOptions}
                hasActiveFilter={hasActiveFilter}
                onStatusChange={setStatus}
                onPegawaiIdChange={setPegawaiId}
                onReset={resetFilters}
              />
            </div>
          )}
        </div>

        <div className='border-t'>
          <DaftarPengeluaranRiilTable
            data={data}
            loading={loading}
            page={page}
            limit={limit}
            total={total}
            totalPages={totalPages}
            onPageChange={setPage}
            onLimitChange={setLimit}
            onEdit={handleEdit}
            onDownload={handleDownload}
            onArsip={handleArsip}
            onDelete={handleDelete}
          />
        </div>
      </div>

      {activeTab === 'luar-kota' && (
        <UnderDevelopment
          title='Pengeluaran Riil Luar Kota Sedang Dikembangkan'
          description='Fitur daftar pengeluaran riil untuk perjalanan dinas luar kota sedang kami siapkan. Untuk saat ini, gunakan tab Dalam Kota.'
        />
      )}

      <DaftarPengeluaranRiilFormDialog
        open={formDialog.open}
        mode={formDialog.open ? formDialog.mode : 'create'}
        item={formDialog.open && formDialog.mode === 'edit' ? formDialog.item : null}
        pegawaiOptions={pegawaiOptions}
        ppkOptions={ppkOptions}
        optionsLoading={optionsLoading}
        optionsError={optionsError}
        submitting={saving}
        error={formError}
        onOpenChange={handleFormOpenChange}
        onSubmit={handleSubmitForm}
      />

      <DaftarPengeluaranRiilDeleteDialog
        open={deleteTarget !== null}
        item={deleteTarget}
        deleting={deleting}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        onConfirm={() => void handleConfirmDelete()}
      />

      <DaftarPengeluaranRiilArsipDialog
        open={arsipDialogOpen}
        item={selectedArsipItem}
        onOpenChange={setArsipDialogOpen}
        onSuccess={mutate}
      />
    </div>
  )
}
