'use client'

import { useEffect, useState } from 'react'
import {
  ChevronDown,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import { useSuratPernyataan } from './hooks/use-surat-pernyataan'
import { SuratPernyataanTable } from './components/surat-pernyataan-table'
import { SuratPernyataanFormDialog } from './components/surat-pernyataan-form-dialog'
import { SuratPernyataanArsipDialog } from './components/surat-pernyataan-arsip-dialog'
import { SuratPernyataanFilters } from './components/surat-pernyataan-filters'

import type { SuratPernyataanListItem } from './types/surat-pernyataan.type'
import type { SuratPernyataanFormValues } from './schemas/surat-pernyataan.schema'
import { cn } from 'cn'

export function SuratPernyataanPage() {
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
    setPage,
    setLimit,
    search,
    setSearch,
    jenisPerjalanan,
    statusArsip,
    pegawaiId,
    setJenisPerjalanan,
    setStatusArsip,
    setPegawaiId,
    resetFilters,
    mutate,
    createItem,
    updateItem,
    deleteItem,
  } = useSuratPernyataan()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create')
  const [selectedItem, setSelectedItem] = useState<SuratPernyataanListItem | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const [arsipDialogOpen, setArsipDialogOpen] = useState(false)
  const [selectedArsipItem, setSelectedArsipItem] = useState<SuratPernyataanListItem | null>(null)

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedDeleteItem, setSelectedDeleteItem] = useState<SuratPernyataanListItem | null>(null)

  const [showFilters, setShowFilters] = useState(false)
  useEffect(() => {
    if (fetchError) {
      toast.error(fetchError)
    }
  }, [fetchError])

  function handleOpenCreate() {
    setDialogMode('create')
    setSelectedItem(null)
    setFormError(null)
    setDialogOpen(true)
  }

  function handleOpenEdit(item: SuratPernyataanListItem) {
    setDialogMode('edit')
    setSelectedItem(item)
    setFormError(null)
    setDialogOpen(true)
  }

  function handleOpenArsip(item: SuratPernyataanListItem) {
    setSelectedArsipItem(item)
    setArsipDialogOpen(true)
  }

  function handleOpenDelete(item: SuratPernyataanListItem) {
    setSelectedDeleteItem(item)
    setDeleteDialogOpen(true)
  }

  function handleDownload(item: SuratPernyataanListItem) {
    window.open(`/api/surat-pernyataan/${item.id}/document`, '_blank')
  }

  async function handleConfirmDelete() {
    if (!selectedDeleteItem) return

    try {
      await deleteItem(selectedDeleteItem.id)

      toast.success('Surat pernyataan berhasil dihapus.')
      setDeleteDialogOpen(false)
      setSelectedDeleteItem(null)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat menghapus surat pernyataan.',
      )
    }
  }

  async function handleSubmitForm(values: SuratPernyataanFormValues) {
    setFormError(null)

    try {
      if (dialogMode === 'edit' && selectedItem) {
        await updateItem(selectedItem.id, values)
        toast.success('Surat pernyataan berhasil diperbarui.')
      } else {
        await createItem(values)
        toast.success('Surat pernyataan berhasil dibuat.')
      }

      setDialogOpen(false)
      setSelectedItem(null)
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Terjadi kesalahan.',
      )
    }
  }

  const hasActiveFilter = Boolean(
    search || jenisPerjalanan || statusArsip || pegawaiId,
  )

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='space-y-1'>
          <div className='flex items-center gap-2'>
            <FileText className='size-5 text-primary' />
            <h1 className='text-2xl font-semibold tracking-tight'>
              Surat Pernyataan
            </h1>
          </div>
          <p className='text-sm text-muted-foreground'>
            Kelola dan arsipkan surat pernyataan perjalanan dinas pegawai.
          </p>
        </div>

        <Button onClick={handleOpenCreate}>
          <Plus className='mr-2 size-4' />
          Buat Surat Pernyataan
        </Button>
      </div>


      <div className='rounded-xl border bg-card shadow-sm'>
        <div className='space-y-3 p-4'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
            {/* Search */}
            <div className='relative min-w-0 flex-1'>
              <Search className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
              <Input
                placeholder='Cari nomor surat atau nama pegawai...'
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className='h-10 pl-9'
              />
            </div>

            {/* Actions */}
            <div className='flex shrink-0 items-center gap-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() => setShowFilters((prev) => !prev)}
                className='h-9 gap-2'
              >
                <SlidersHorizontal className='size-4' />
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
                className='h-9 gap-2'
              >
                <RefreshCw
                  className={cn('size-4', loading && 'animate-spin')}
                />
                <span className='hidden sm:inline'>Muat ulang</span>
              </Button>
            </div>
          </div>

          {/* Filter Dropdown */}
          {showFilters && (
            <div className='border-t pt-3'>
              <SuratPernyataanFilters
                jenisPerjalanan={jenisPerjalanan}
                statusArsip={statusArsip}
                pegawaiId={pegawaiId}
                hasActiveFilter={hasActiveFilter}
                onJenisPerjalananChange={setJenisPerjalanan}
                onStatusArsipChange={setStatusArsip}
                onPegawaiIdChange={setPegawaiId}
                onReset={resetFilters}
              />
            </div>
          )}
        </div>

        {/* Table */}
        <div className='border-t'>
          <SuratPernyataanTable
            data={data}
            loading={loading}
            page={page}
            limit={limit}
            total={total}
            totalPages={totalPages}
            onPageChange={setPage}
            onLimitChange={setLimit}
            onEdit={handleOpenEdit}
            onArsip={handleOpenArsip}
            onDownload={handleDownload}
            onDelete={handleOpenDelete}
          />
        </div>
      </div>


      <SuratPernyataanFormDialog
        open={dialogOpen}
        mode={dialogMode}
        item={selectedItem}
        submitting={saving}
        error={formError}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmitForm}
      />

      <SuratPernyataanArsipDialog
        open={arsipDialogOpen}
        item={selectedArsipItem}
        onOpenChange={setArsipDialogOpen}
        onSuccess={() => {
          void mutate()
        }}
      />

      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!deleting) {
            setDeleteDialogOpen(open)
          }
        }}
      >
        <AlertDialogContent size='default' className='gap-5'>
          <AlertDialogHeader className='gap-3'>
            <AlertDialogMedia className='size-12 rounded-xl bg-destructive/10 text-destructive'>
              <Trash2 className='size-6' />
            </AlertDialogMedia>

            <div className='space-y-1.5'>
              <AlertDialogTitle className='text-lg font-semibold'>
                Hapus Surat Pernyataan?
              </AlertDialogTitle>

              <AlertDialogDescription className='text-sm leading-relaxed'>
                Apakah kamu yakin ingin menghapus surat pernyataan ini? Data
                yang dihapus beserta arsip dokumennya tidak dapat
                dikembalikan.
              </AlertDialogDescription>
            </div>
          </AlertDialogHeader>

          {selectedDeleteItem && (
            <div className='space-y-3 rounded-xl border bg-muted/30 p-4'>
              <div className='flex items-start gap-3'>
                <div className='flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background'>
                  <FileText className='size-4 text-muted-foreground' />
                </div>

                <div className='min-w-0 flex-1 space-y-1'>
                  <p className='text-xs text-muted-foreground'>
                    Nomor Surat Pernyataan
                  </p>
                  <p className='break-all text-sm font-semibold'>
                    {selectedDeleteItem.nomorSurat}
                  </p>
                </div>
              </div>

              <div className='space-y-1 border-t pt-3'>
                <p className='text-xs text-muted-foreground'>
                  Pelaksana Perjalanan Dinas
                </p>
                <p className='text-sm font-medium'>
                  {selectedDeleteItem.nama}
                </p>
              </div>
            </div>
          )}

          <AlertDialogFooter className='gap-2'>
            <AlertDialogCancel
              disabled={deleting}
              className='mt-0 w-full sm:w-auto'
            >
              Batal
            </AlertDialogCancel>

            <AlertDialogAction
              variant='destructive'
              disabled={deleting}
              onClick={(event) => {
                event.preventDefault()
                void handleConfirmDelete()
              }}
              className='w-full gap-2 sm:w-auto'
            >
              {deleting ? (
                <>
                  <Loader2 className='size-4 animate-spin' />
                  Menghapus...
                </>
              ) : (
                <>
                  <Trash2 className='size-4' />
                  Hapus Surat Pernyataan
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
