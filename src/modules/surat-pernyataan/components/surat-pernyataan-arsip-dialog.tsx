'use client'

import { useRef, useState } from 'react'
import {
  Download,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import type { SuratPernyataanListItem } from '../types/surat-pernyataan.type'

type SuratPernyataanArsipDialogProps = {
  open: boolean
  item: SuratPernyataanListItem | null
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function SuratPernyataanArsipDialog({
  open,
  item,
  onOpenChange,
  onSuccess,
}: SuratPernyataanArsipDialogProps) {
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!item) return null

  function formatBytes(bytes: number | null | undefined) {
    if (!bytes) return '-'
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)

    setUploading(true)
    try {
      const response = await fetch(`/api/surat-pernyataan/${item.id}/arsip`, {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Gagal mengunggah arsip.')
      }

      toast.success('Arsip surat pernyataan berhasil diunggah.')
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      onSuccess?.()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Terjadi kesalahan saat upload.',
      )
    } finally {
      setUploading(false)
    }
  }

  async function handleDeleteArsip() {
    if (!confirm('Apakah Anda yakin ingin menghapus arsip dokumen ini?')) return

    setDeleting(true)
    try {
      const response = await fetch(`/api/surat-pernyataan/${item.id}/arsip`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Gagal menghapus arsip.')
      }

      toast.success('Arsip surat pernyataan berhasil dihapus.')
      onSuccess?.()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Terjadi kesalahan saat menghapus arsip.',
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-xl'>
        <DialogHeader className='flex flex-row items-start gap-3 space-y-0'>
          <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
            <FileText className='size-5' />
          </div>
          <div className='space-y-1'>
            <DialogTitle className='text-lg font-semibold'>
              Arsip Dokumen
            </DialogTitle>
            <DialogDescription className='text-xs sm:text-sm text-muted-foreground'>
              Scan surat pernyataan yang sudah ditandatangani untuk nomor surat{' '}
              <span className='font-medium text-foreground'>{item.nomorSurat}</span>
            </DialogDescription>
          </div>
        </DialogHeader>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type='file'
          className='hidden'
          onChange={handleFileUpload}
          accept='.pdf,.doc,.docx,.jpg,.jpeg,.png'
        />

        <div className='space-y-4 py-2'>
          {item.arsip ? (
            <div className='space-y-4'>
              {/* Kotak Informasi File */}
              <div className='flex items-center gap-3 rounded-xl border bg-muted/30 p-3.5'>
                <div className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
                  <FileText className='size-5' />
                </div>
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium text-foreground'>
                    {item.arsip.namaFile}
                  </p>
                  <p className='text-xs text-muted-foreground mt-0.5'>
                    {formatBytes(item.arsip.ukuran)} {item.arsip.createdAt ? `• Diunggah ${new Date(item.arsip.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}` : ''}
                  </p>
                </div>
              </div>

              {/* Tombol Aksi Arsip: Unduh, Ganti File, & Hapus */}
              <div className='flex flex-wrap items-center gap-2 pt-1'>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='h-9 gap-1.5 cursor-pointer'
                  onClick={() => window.open(item.arsip?.url, '_blank')}
                >
                  <Download className='size-4' />
                  Unduh
                </Button>

                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='h-9 gap-1.5 cursor-pointer'
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading ? (
                    <Loader2 className='size-4 animate-spin' />
                  ) : (
                    <RefreshCw className='size-4' />
                  )}
                  {uploading ? 'Mengganti...' : 'Ganti File'}
                </Button>

                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='h-9 gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive cursor-pointer ml-auto'
                  onClick={handleDeleteArsip}
                  disabled={deleting}
                >
                  {deleting ? (
                    <Loader2 className='size-4 animate-spin' />
                  ) : (
                    <Trash2 className='size-4' />
                  )}
                  {deleting ? 'Menghapus...' : 'Hapus Arsip'}
                </Button>
              </div>
            </div>
          ) : (
            <div className='space-y-4'>
              <div className='flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center bg-muted/10'>
                <div className='flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-3'>
                  <Upload className='size-6' />
                </div>
                <p className='text-sm font-medium'>Belum ada arsip dokumen</p>
                <p className='text-xs text-muted-foreground mt-1 max-w-sm'>
                  Unggah file scan dokumen fisik surat pernyataan yang sudah ditandatangani (PDF, DOCX, atau Gambar).
                </p>

                <Button
                  type='button'
                  className='mt-4 h-9 gap-2 cursor-pointer'
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading ? (
                    <Loader2 className='size-4 animate-spin' />
                  ) : (
                    <Upload className='size-4' />
                  )}
                  {uploading ? 'Mengunggah...' : 'Unggah File Arsip'}
                </Button>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className='pt-2'>
          <Button
            type='button'
            variant='secondary'
            onClick={() => onOpenChange(false)}
          >
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
