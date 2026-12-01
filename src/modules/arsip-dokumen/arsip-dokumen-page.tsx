'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Archive, Plus, RefreshCw, Search } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import { ArsipDokumenDeleteDialog } from './components/arsip-dokumen-delete-dialog'
import { ArsipDokumenDetailDialog } from './components/arsip-dokumen-detail-dialog'
import { ArsipDokumenFormDialog } from './components/arsip-dokumen-form-dialog'
import type { ArsipDokumenFormValues } from './components/arsip-dokumen-form'
import { ArsipDokumenTable } from './components/arsip-dokumen-table'
import { useArsipDokumen } from './hooks/use-arsip-dokumen'
import {
  deleteArsipDokumen,
  getArsipDokumenById,
  type ArsipDokumenDetail,
  type ArsipDokumenListItem,
} from './services/arsip-dokumen.service'

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export default function ArsipDokumenPage() {
  const {
    data,
    pagination,
    loading,
    error,
    setSearch,
    setPage,
    setLimit,
    refresh,
  } = useArsipDokumen()

  const [search, setSearchValue] = useState('')
  const [detail, setDetail] = useState<ArsipDokumenDetail | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [editingArsip, setEditingArsip] = useState<ArsipDokumenDetail | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [deletingTarget, setDeletingTarget] = useState<ArsipDokumenListItem | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (error) {
      toast.error(error)
    }
  }, [error])

  async function handleDetail(item: ArsipDokumenListItem) {
    try {
      const result = await getArsipDokumenById(item.id)

      setDetail(result)
      setDetailOpen(true)
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, 'Gagal memuat detail arsip.'),
      )
    }
  }

  function handleView(item: ArsipDokumenListItem) {
    window.open(
      `/api/arsip-dokumen/${item.id}/document?disposition=inline`,
      '_blank',
      'noopener,noreferrer',
    )
  }

  async function handleDownload(item: ArsipDokumenListItem) {
    try {
      const response = await fetch(
        `/api/arsip-dokumen/${item.id}/document?disposition=attachment`,
        {
          credentials: 'include',
        },
      )

      if (!response.ok) {
        const result = await response.json().catch(() => null)

        throw new Error(
          result?.error?.message ?? 'Gagal mengunduh dokumen.',
        )
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = item.googleDriveFileName

      document.body.appendChild(link)
      link.click()
      link.remove()

      URL.revokeObjectURL(url)
      toast.success('Dokumen berhasil diunduh.')
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, 'Gagal mengunduh dokumen.'),
      )
    }
  }

  function handleDelete(item: ArsipDokumenListItem) {
    if (deleting) return

    setDeletingTarget(item)
    setDeleteOpen(true)
  }

  async function handleConfirmDelete() {
    if (!deletingTarget || deleting) return

    setDeleting(true)

    try {
      await deleteArsipDokumen(deletingTarget.id)
      toast.success('Arsip dokumen berhasil dihapus.')
      setDeleteOpen(false)
      setDeletingTarget(null)
      await refresh()
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, 'Gagal menghapus arsip dokumen.'),
      )
    } finally {
      setDeleting(false)
    }
  }

  function handleCreate() {
    setFormMode('create')
    setEditingArsip(null)
    setFormOpen(true)
  }

  async function handleEdit(item: ArsipDokumenListItem) {
    try {
      const result = await getArsipDokumenById(item.id)

      setFormMode('edit')
      setEditingArsip(result)
      setFormOpen(true)
    } catch (requestError) {
      toast.error(
        getErrorMessage(requestError, 'Gagal memuat arsip untuk diedit.'),
      )
    }
  }

  async function handleFormSubmit(values: ArsipDokumenFormValues) {
    setSubmitting(true)
    setFormError(null)

    try {
      let response: Response

      if (formMode === 'create') {
        const formData = new FormData()

        formData.append('sumber', values.sumber)
        formData.append('sumberDokumenId', values.sumberDokumenId)
        formData.append('nomorDokumen', values.nomorDokumen)
        formData.append('judul', values.judul)
        formData.append('tanggalDokumen', values.tanggalDokumen)
        formData.append('metodeTandaTangan', values.metodeTandaTangan)
        formData.append('keterangan', values.keterangan)

        if (values.file) {
          formData.append('file', values.file)
        }

        response = await fetch('/api/arsip-dokumen', {
          method: 'POST',
          credentials: 'include',
          body: formData,
        })
      } else {
        if (!editingArsip) {
          throw new Error('Data arsip yang akan diedit tidak ditemukan.')
        }

        response = await fetch(`/api/arsip-dokumen/${editingArsip.id}`, {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nomorDokumen: values.nomorDokumen,
            judul: values.judul,
            tanggalDokumen: values.tanggalDokumen,
            metodeTandaTangan: values.metodeTandaTangan,
            keterangan: values.keterangan,
          }),
        })
      }

      const result = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          result?.error?.message ?? 'Gagal menyimpan arsip dokumen.',
        )
      }

      toast.success(
        formMode === 'create'
          ? 'Dokumen berhasil diarsipkan.'
          : 'Metadata arsip berhasil diperbarui.',
      )

      setFormOpen(false)
      setEditingArsip(null)
      await refresh()
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        'Terjadi kesalahan saat menyimpan arsip.',
      )

      setFormError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='space-y-1'>
          <div className='flex items-center gap-2'>
            <Archive className='size-5 text-primary' />
            <h1 className='text-2xl font-semibold tracking-tight'>
              Arsip Dokumen
            </h1>
          </div>

          <p className='text-sm text-muted-foreground'>
            Kelola dan temukan dokumen administrasi yang telah diarsipkan.
          </p>
        </div>

        <Button onClick={handleCreate}>
          <Plus className='mr-2 size-4' />
          Tambah Arsip
        </Button>
      </div>

      <div className='rounded-xl border bg-card p-4'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div className='relative w-full sm:max-w-sm'>
            <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />

            <Input
              value={search}
              onChange={(event) => {
                const value = event.target.value

                setSearchValue(value)
                setSearch(value)
              }}
              placeholder='Cari nomor atau judul dokumen...'
              className='pl-9'
            />
          </div>

          <Button
            type='button'
            variant='outline'
            onClick={refresh}
            disabled={loading}
          >
            <RefreshCw className='mr-2 size-4' />
            Muat ulang
          </Button>
        </div>

        <div className='mt-4'>
          <ArsipDokumenTable
            data={data}
            loading={loading}
            page={pagination.page}
            limit={pagination.limit}
            total={pagination.total}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
            onLimitChange={setLimit}
            onDetail={handleDetail}
            onEdit={handleEdit}
            onView={handleView}
            onDownload={handleDownload}
            onDelete={handleDelete}
          />
        </div>
      </div>

      <ArsipDokumenDetailDialog
        open={detailOpen}
        arsip={detail}
        onOpenChange={setDetailOpen}
      />

      <ArsipDokumenFormDialog
        open={formOpen}
        mode={formMode}
        arsip={editingArsip}
        onOpenChange={setFormOpen}
        onSubmit={handleFormSubmit}
        submitting={submitting}
        error={formError}
      />

      <ArsipDokumenDeleteDialog
        open={deleteOpen}
        arsip={deletingTarget}
        deleting={deleting}
        onOpenChange={(nextOpen) => {
          setDeleteOpen(nextOpen)
          if (!nextOpen) {
            setDeletingTarget(null)
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
