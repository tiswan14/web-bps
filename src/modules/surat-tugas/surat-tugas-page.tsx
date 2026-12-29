'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { downloadWord } from '@/lib/download-word'
import { FileText, Loader2, Trash2 } from 'lucide-react'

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

import { SuratTugasList } from './components/surat-tugas-list'
import { SuratTugasFormDialog } from './components/surat-tugas-form-dialog'
import { SuratTugasDetailDialog } from './components/surat-tugas-detail-dialog'
import { SuratTugasArsipDialog } from './components/surat-tugas-arsip-dialog'
import { useSuratTugas } from './hooks/use-surat-tugas'
import {
  deleteSuratTugasArsip,
  getSuratTugasById,
  uploadSuratTugasArsip,
  type SuratTugas,
  type SuratTugasListItem,
} from './services/surat-tugas.service'
import type { SuratTugasFormValues } from './schemas/surat-tugas.schema'

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export default function SuratTugasPage() {
  const {
    data,
    pagination,
    params,
    loading,
    saving,
    deleting,
    error,
    setSearch,
    setStatus,
    setPage,
    refresh,
    addItem,
    editItem,
    removeItem,
  } = useSuratTugas()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create')
  const [selectedSurat, setSelectedSurat] = useState<SuratTugas | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailSurat, setDetailSurat] = useState<SuratTugas | null>(null)
  const [arsipBusy, setArsipBusy] = useState(false)
  const [arsipOpen, setArsipOpen] = useState(false)
  const [arsipSurat, setArsipSurat] = useState<SuratTugas | null>(null)
  const [deleteTarget, setDeleteTarget] =
    useState<SuratTugasListItem | null>(null)

  useEffect(() => {
    if (error) {
      toast.error(error)
    }
  }, [error])

  async function handleDetail(item: SuratTugasListItem) {
    setLoadingDetail(true)

    try {
      const detail = await getSuratTugasById(item.id)
      setDetailSurat(detail)
      setDetailOpen(true)
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, 'Gagal memuat detail surat tugas.'),
      )
    } finally {
      setLoadingDetail(false)
    }
  }

  function handleCreate() {
    setDialogMode('create')
    setSelectedSurat(null)
    setDialogOpen(true)
  }

  async function handleArsip(item: SuratTugasListItem) {
    setLoadingDetail(true)

    try {
      const detail = await getSuratTugasById(item.id)
      setArsipSurat(detail)
      setArsipOpen(true)
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, 'Gagal memuat data arsip surat tugas.'),
      )
    } finally {
      setLoadingDetail(false)
    }
  }

  async function handleEdit(item: SuratTugasListItem) {
    setLoadingDetail(true)

    try {
      const detail = await getSuratTugasById(item.id)
      setSelectedSurat(detail)
      setDialogMode('edit')
      setDialogOpen(true)
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, 'Gagal memuat detail surat tugas.'),
      )
    } finally {
      setLoadingDetail(false)
    }
  }

  async function handleDownload(item: SuratTugasListItem) {
    await downloadWord(`/api/surat-tugas/${item.id}/document`)
  }

  async function reloadDetail(id: string) {
    const detail = await getSuratTugasById(id)

    if (detailSurat?.id === id) {
      setDetailSurat(detail)
    }

    if (arsipSurat?.id === id) {
      setArsipSurat(detail)
    }

    refresh()
    return detail
  }

  async function handleUploadArsip(file: File) {
    if (!arsipSurat) return

    setArsipBusy(true)

    try {
      await uploadSuratTugasArsip(arsipSurat.id, file)
      await reloadDetail(arsipSurat.id)
      setArsipOpen(false)
      toast.success('Arsip surat tugas berhasil diunggah.')
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, 'Gagal mengunggah arsip.'),
      )
    } finally {
      setArsipBusy(false)
    }
  }

  async function handleDeleteArsip() {
    if (!arsipSurat) return

    setArsipBusy(true)

    try {
      await deleteSuratTugasArsip(arsipSurat.id)
      setArsipOpen(false)
      await reloadDetail(arsipSurat.id)
      toast.success('Arsip surat tugas berhasil dihapus.')
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, 'Gagal menghapus arsip.'),
      )
    } finally {
      setArsipBusy(false)
    }
  }

  async function handleSubmit(values: SuratTugasFormValues) {
    const success =
      dialogMode === 'create'
        ? await addItem(values)
        : selectedSurat
          ? await editItem(selectedSurat.id, values)
          : false

    if (success) {
      toast.success(
        dialogMode === 'create'
          ? 'Surat tugas berhasil dibuat.'
          : 'Surat tugas berhasil diperbarui.',
      )

      setDialogOpen(false)
      setSelectedSurat(null)
    }
  }

  function handleDelete(item: SuratTugasListItem) {
    setDeleteTarget(item)
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return

    const success = await removeItem(deleteTarget)

    if (success) {
      toast.success('Surat tugas berhasil dihapus.')
      setDeleteTarget(null)
    }
  }

  return (
    <div className='grid gap-4 p-4'>
      <SuratTugasList
        data={data}
        loading={loading || loadingDetail}
        status={params.status ?? 'SEMUA'}
        page={pagination.page}
        limit={pagination.limit}
        totalPages={pagination.totalPages}
        onSearch={setSearch}
        onStatus={setStatus}
        onPage={setPage}
        onRefresh={refresh}
        onCreate={handleCreate}
        onDetail={handleDetail}
        onDownload={handleDownload}
        onArsip={handleArsip}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <SuratTugasDetailDialog
        open={detailOpen}
        suratTugas={detailSurat}
        onOpenChange={setDetailOpen}
      />

      <SuratTugasArsipDialog
        open={arsipOpen}
        suratTugas={arsipSurat}
        busy={arsipBusy}
        onUpload={handleUploadArsip}
        onDelete={handleDeleteArsip}
        onOpenChange={setArsipOpen}
      />

      <SuratTugasFormDialog
        open={dialogOpen}
        mode={dialogMode}
        suratTugas={selectedSurat}
        submitting={saving}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
      />


      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setDeleteTarget(null)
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
                Hapus Surat Tugas?
              </AlertDialogTitle>

              <AlertDialogDescription className='text-sm leading-relaxed'>
                Apakah kamu yakin ingin menghapus surat tugas ini? Data yang
                dihapus tidak dapat dikembalikan.
              </AlertDialogDescription>
            </div>
          </AlertDialogHeader>

          {deleteTarget && (
            <div className='space-y-3 rounded-xl border bg-muted/30 p-4'>
              <div className='flex items-start gap-3'>
                <div className='flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background'>
                  <FileText className='size-4 text-muted-foreground' />
                </div>

                <div className='min-w-0 flex-1 space-y-1'>
                  <p className='text-xs text-muted-foreground'>
                    Nomor Surat Tugas
                  </p>
                  <p className='break-all text-sm font-semibold'>
                    {deleteTarget.nomorSurat}
                  </p>
                </div>
              </div>

              <div className='space-y-1 border-t pt-3'>
                <p className='text-xs text-muted-foreground'>
                  Tujuan Pelaksanaan
                </p>
                <p className='text-sm font-medium'>
                  {deleteTarget.tujuan}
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
              onClick={handleConfirmDelete}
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
                  Hapus Surat Tugas
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  )
}
