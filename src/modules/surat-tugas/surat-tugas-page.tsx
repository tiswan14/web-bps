'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { FileText, Plus, RefreshCw, Search, Trash2 } from 'lucide-react'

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

import { SuratTugasTable } from './components/surat-tugas-table'
import { SuratTugasFormDialog } from './components/surat-tugas-form-dialog'
import { SuratTugasDetailDialog } from './components/surat-tugas-detail-dialog'
import { useSuratTugas } from './hooks/use-surat-tugas'
import {
  getSuratTugasById,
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
    setLimit,
    refresh,
    addItem,
    editItem,
    removeItem,
  } = useSuratTugas()

  const [search, setSearchValue] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create')
  const [selectedSurat, setSelectedSurat] = useState<SuratTugas | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailSurat, setDetailSurat] = useState<SuratTugas | null>(null)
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
    try {
      const response = await fetch(
        `/api/surat-tugas/${item.id}/document`,
        {
          credentials: 'include',
        },
      )

      if (!response.ok) {
        const result = await response.json().catch(() => null)

        throw new Error(
          result?.error?.message ?? 'Gagal mengunduh surat tugas.',
        )
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = `Surat-Tugas-${item.nomorSurat}.docx`

      document.body.appendChild(link)
      link.click()
      link.remove()

      URL.revokeObjectURL(url)
      toast.success('Surat tugas berhasil diunduh.')
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, 'Gagal mengunduh surat tugas.'),
      )
    }
  }

  async function handleGoogleDocs(item: SuratTugasListItem) {
    const newWindow = window.open('about:blank', '_blank')

    try {
      const response = await fetch(
        `/api/surat-tugas/${item.id}/google-doc`,
        {
          method: 'POST',
          credentials: 'include',
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result?.error?.message ??
          result?.message ??
          'Gagal membuat Google Docs.',
        )
      }

      const url = result.data?.url

      if (!url) {
        throw new Error('URL Google Docs tidak ditemukan.')
      }

      if (newWindow) {
        newWindow.location.href = url
      } else {
        window.location.href = url
      }

      toast.success('Google Docs berhasil dibuka.')
    } catch (requestError) {
      newWindow?.close()

      toast.error(
        getErrorMessage(requestError, 'Gagal membuka Google Docs.'),
      )
    }
  }

  async function handlePrint(item: SuratTugasListItem) {
    const printWindow = window.open('about:blank', '_blank')

    try {
      const response = await fetch(
        `/api/surat-tugas/${item.id}/google-doc/pdf`,
        {
          credentials: 'include',
        },
      )

      if (!response.ok) {
        const result = await response.json().catch(() => null)

        throw new Error(
          result?.error?.message ??
          result?.message ??
          'Gagal membuat PDF.',
        )
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)

      if (printWindow) {
        printWindow.location.href = url
      } else {
        window.location.href = url
      }

      toast.success('PDF surat tugas berhasil dibuat.')
    } catch (requestError) {
      printWindow?.close()

      toast.error(
        getErrorMessage(requestError, 'Gagal mencetak surat tugas.'),
      )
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
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='space-y-1'>
          <div className='flex items-center gap-2'>
            <FileText className='size-5 text-primary' />
            <h1 className='text-2xl font-semibold tracking-tight'>
              Surat Tugas
            </h1>
          </div>
          <p className='text-sm text-muted-foreground'>
            Kelola surat tugas dan daftar peserta penugasan.
          </p>
        </div>

        <Button onClick={handleCreate}>
          <Plus className='mr-2 size-4' />
          Buat Surat Tugas
        </Button>
      </div>

      <div className='rounded-xl border bg-card p-4'>
        <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
          <div className='relative w-full lg:max-w-sm'>
            <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
            <Input
              value={search}
              onChange={(event) => {
                const value = event.target.value
                setSearchValue(value)
                setSearch(value)
              }}
              placeholder='Cari nomor surat, tujuan, atau lokasi...'
              className='pl-9'
            />
          </div>

          <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
            <select
              value={params.status ?? 'SEMUA'}
              onChange={(event) => {
                setStatus(
                  event.target.value as
                    | 'SEMUA'
                    | 'DRAFT'
                    | 'DIARSIPKAN',
                )
              }}
              className='h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'
              aria-label='Filter status surat'
            >
              <option value='SEMUA'>Semua status</option>
              <option value='DRAFT'>Draft</option>
              <option value='DIARSIPKAN'>Diarsipkan</option>
            </select>

            <Button
              type='button'
              variant='outline'
              onClick={refresh}
              disabled={loading || deleting}
            >
              <RefreshCw className='mr-2 size-4' />
              Muat ulang
            </Button>
          </div>
        </div>

        <div className='mt-4'>
          <SuratTugasTable
            data={data}
            loading={loading || loadingDetail}
            page={pagination.page}
            limit={pagination.limit}
            total={pagination.total}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
            onLimitChange={setLimit}
            onDetail={handleDetail}
            onDownload={handleDownload}
            onGoogleDocs={handleGoogleDocs}
            onPrint={handlePrint}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      </div>

      <SuratTugasDetailDialog
        open={detailOpen}
        suratTugas={detailSurat}
        onOpenChange={setDetailOpen}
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
        <AlertDialogContent size='sm'>
          <AlertDialogHeader>
            <div className='mb-2 flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive'>
              <Trash2 className='size-5' />
            </div>

            <AlertDialogTitle>
              Hapus Surat Tugas?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Apakah kamu yakin ingin menghapus surat tugas{' '}
              <span className='font-semibold text-foreground'>
                {deleteTarget?.nomorSurat}
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>
              Batal
            </AlertDialogCancel>

            <AlertDialogAction
              variant='destructive'
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting ? 'Menghapus...' : 'Ya, Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
