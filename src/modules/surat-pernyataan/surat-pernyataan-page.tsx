'use client'

import { useEffect, useState } from 'react'
import {
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Search,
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
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import { useSuratPernyataan } from './hooks/use-surat-pernyataan'
import { SuratPernyataanTable } from './components/surat-pernyataan-table'
import { SuratPernyataanFormDialog } from './components/surat-pernyataan-form-dialog'
import { SuratPernyataanArsipDialog } from './components/surat-pernyataan-arsip-dialog'

import type { SuratPernyataanListItem } from './types/surat-pernyataan.type'
import type { SuratPernyataanFormValues } from './schemas/surat-pernyataan.schema'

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

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex items-start gap-3'>
          <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
            <FileText className='size-5' />
          </div>

          <div>
            <h1 className='text-2xl font-semibold tracking-tight'>
              Surat Pernyataan
            </h1>
            <p className='text-sm text-muted-foreground'>
              Kelola dan arsipkan surat pernyataan perjalanan dinas pegawai.
            </p>
          </div>
        </div>

        <Button onClick={handleOpenCreate} className='gap-2'>
          <Plus className='size-4' />
          Buat Surat Pernyataan
        </Button>
      </div>

      <div className='rounded-xl border bg-card p-4'>
        <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
          <div className='relative w-full lg:max-w-sm'>
            <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
            <Input
              placeholder='Cari nomor surat atau nama pegawai...'
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className='pl-9'
            />
          </div>

          <Button
            type='button'
            variant='outline'
            className='gap-2'
            onClick={mutate}
            disabled={loading}
          >
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
            Muat ulang
          </Button>
        </div>

        <div className='mt-4'>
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
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className='flex items-center gap-2'>
              <Trash2 className='size-5 text-destructive' />
              Hapus Surat Pernyataan?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Surat Pernyataan atas nama{' '}
              <span className='font-semibold text-foreground'>
                {selectedDeleteItem?.nama}
              </span>{' '}
              dengan nomor surat{' '}
              <span className='font-semibold text-foreground'>
                {selectedDeleteItem?.nomorSurat}
              </span>{' '}
              akan dihapus beserta arsip dokumen terkait. Tindakan ini tidak
              dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>
              Batal
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault()
                void handleConfirmDelete()
              }}
              disabled={deleting}
              className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
            >
              {deleting ? (
                <Loader2 className='mr-2 size-4 animate-spin' />
              ) : (
                <Trash2 className='mr-2 size-4' />
              )}
              {deleting ? 'Menghapus...' : 'Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
