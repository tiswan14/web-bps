'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useSuratPernyataan } from './hooks/use-surat-pernyataan'
import { SuratPernyataanTable } from './components/surat-pernyataan-table'
import { SuratPernyataanFormDialog } from './components/surat-pernyataan-form-dialog'
import type { SuratPernyataanListItem } from './types/surat-pernyataan.type'

export function SuratPernyataanPage() {
  const {
    data,
    loading,
    page,
    limit,
    total,
    totalPages,
    setPage,
    setLimit,
    search,
    setSearch,
    mutate,
  } = useSuratPernyataan()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create')
  const [selectedItem, setSelectedItem] = useState<SuratPernyataanListItem | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleOpenCreate() {
    setDialogMode('create')
    setSelectedItem(null)
    setError(null)
    setDialogOpen(true)
  }

  function handleOpenEdit(item: SuratPernyataanListItem) {
    setDialogMode('edit')
    setSelectedItem(item)
    setError(null)
    setDialogOpen(true)
  }

  function handleDownload(item: SuratPernyataanListItem) {
    window.open(`/api/surat-pernyataan/${item.id}/document`, '_blank')
  }

  async function handleDelete(item: SuratPernyataanListItem) {
    if (!confirm(`Apakah Anda yakin ingin menghapus Surat Pernyataan untuk ${item.nama}?`)) {
      return
    }

    try {
      const response = await fetch(`/api/surat-pernyataan/${item.id}`, {
        method: 'DELETE',
        credentials: 'include',
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result?.error?.message ?? 'Gagal menghapus surat pernyataan.')
      }

      mutate()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Terjadi kesalahan saat menghapus.')
    }
  }

  async function handleSubmitForm(values: any) {
    setSubmitting(true)
    setError(null)

    try {
      const url =
        dialogMode === 'edit' && selectedItem
          ? `/api/surat-pernyataan/${selectedItem.id}`
          : '/api/surat-pernyataan'

      const method = dialogMode === 'edit' ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
        credentials: 'include',
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result?.error?.message ?? 'Gagal menyimpan data.')
      }

      setDialogOpen(false)
      mutate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>Surat Pernyataan</h1>
          <p className='text-sm text-muted-foreground'>
            Kelola dan arsipkan surat pernyataan perjalanan dinas pegawai.
          </p>
        </div>

        <Button onClick={handleOpenCreate} className='gap-2'>
          <Plus className='size-4' />
          Buat Surat Pernyataan
        </Button>
      </div>

      <div className='flex items-center gap-2'>
        <input
          type='text'
          placeholder='Cari nomor surat atau nama pegawai...'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className='flex h-9 w-full max-w-sm rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'
        />
      </div>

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
        onDownload={handleDownload}
        onDelete={handleDelete}
      />

      <SuratPernyataanFormDialog
        open={dialogOpen}
        mode={dialogMode}
        arsip={selectedItem as any}
        submitting={submitting}
        error={error}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmitForm}
      />
    </div>
  )
}
