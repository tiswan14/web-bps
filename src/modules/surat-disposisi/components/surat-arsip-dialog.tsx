'use client'
import { useRef, useState, type DragEvent } from 'react'
import { CloudUpload, Download, ExternalLink, FileImage, FileText, LoaderCircle, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { deleteSuratArsipFile, getSuratArsipUrl, uploadSuratArsipFile } from '../services/surat-disposisi.service'
import type { SuratListItem } from '../types/surat-disposisi.type'
import { ARSIP_MIME_LABEL, formatFileSize, isPreviewableMime, SURAT_ARSIP_ACCEPT_ATTR, SURAT_ARSIP_ACCEPTED_TYPES, SURAT_ARSIP_MAX_SIZE } from '../utils/surat-disposisi.util'

type SuratArsipDialogProps = {
  open: boolean
  item: SuratListItem | null
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function SuratArsipDialog({ open, item, onOpenChange, onSuccess }: SuratArsipDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const arsip = item?.fileArsip ?? null
  const busy = uploading || deleting

  async function handleFile(file: File | undefined) {
    if (!item || !file) return
    setError(null)
    if (!(SURAT_ARSIP_ACCEPTED_TYPES as readonly string[]).includes(file.type)) { setError('Format tidak didukung. Pilih PDF, DOC, DOCX, JPG, atau PNG.'); return }
    if (file.size <= 0) { setError('File kosong tidak dapat diunggah.'); return }
    if (file.size > SURAT_ARSIP_MAX_SIZE) { setError('Ukuran file maksimal 10 MB.'); return }
    setUploading(true)
    try {
      await uploadSuratArsipFile(item.id, file)
      toast.success(arsip ? 'Arsip surat berhasil diganti.' : 'Arsip surat berhasil diunggah.')
      setConfirmDelete(false)
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah arsip.')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function handleDelete() {
    if (!item || !arsip) return
    setError(null); setDeleting(true)
    try {
      await deleteSuratArsipFile(item.id)
      toast.success('File arsip berhasil dihapus.')
      setConfirmDelete(false)
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus arsip.')
    } finally { setDeleting(false) }
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault(); setDragging(false)
    if (!busy) void handleFile(e.dataTransfer.files[0])
  }

  const previewUrl = item && arsip ? `${getSuratArsipUrl(item.id)}?v=${encodeURIComponent(arsip.uploadedAt)}` : ''
  const downloadUrl = item && arsip ? getSuratArsipUrl(item.id, true) : ''
  const isImage = arsip?.mimeType.startsWith('image/') ?? false
  const canPreview = arsip ? isPreviewableMime(arsip.mimeType) : false

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!busy) { setConfirmDelete(false); setError(null); onOpenChange(next) } }}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>Arsip Dokumen Surat</DialogTitle>
          <DialogDescription>{item ? `${item.nomor} — ${item.asalTujuan}` : 'Unggah atau kelola berkas arsip surat.'}</DialogDescription>
        </DialogHeader>
        <input ref={inputRef} type='file' accept={SURAT_ARSIP_ACCEPT_ATTR} className='hidden' onChange={(e) => void handleFile(e.target.files?.[0])} />
        {error && <div className='rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive'>{error}</div>}
        {item && arsip && (
          <div className='space-y-3 rounded-xl border bg-muted/30 p-3.5'>
            <div className='flex flex-wrap items-start justify-between gap-3'>
              <div className='flex min-w-0 items-start gap-2.5'>
                <div className='flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-primary'>{isImage ? <FileImage className='size-4' /> : <FileText className='size-4' />}</div>
                <div className='min-w-0'>
                  <p className='truncate text-sm font-medium text-foreground' title={arsip.namaFile}>{arsip.namaFile}</p>
                  <div className='mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
                    <Badge variant='outline' className='px-1.5 py-0 text-[10px]'>{ARSIP_MIME_LABEL[arsip.mimeType] ?? 'FILE'}</Badge>
                    <span>{formatFileSize(arsip.ukuran)}</span>
                  </div>
                </div>
              </div>
              <div className='flex flex-wrap items-center gap-1.5'>
                <Button size='sm' variant='outline' nativeButton={false} render={<a href={previewUrl} target='_blank' rel='noreferrer' />} className='cursor-pointer gap-1.5'><ExternalLink className='size-3.5' /><span>Buka</span></Button>
                <Button size='sm' nativeButton={false} render={<a href={downloadUrl} download={arsip.namaFile} />} className='cursor-pointer gap-1.5'><Download className='size-3.5' /><span>Unduh</span></Button>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {canPreview ? (isImage ? <img src={previewUrl} alt={arsip.namaFile} className='max-h-72 w-full rounded-lg border bg-background object-contain' /> : <iframe src={previewUrl} title={arsip.namaFile} className='h-80 w-full rounded-lg border bg-background' />) : (
              <div className='rounded-lg border border-dashed bg-background p-4 text-center text-xs text-muted-foreground'>Preview langsung belum tersedia untuk dokumen Word (DOC/DOCX). Silakan klik <strong>Unduh</strong> untuk membukanya.</div>
            )}
            <div className='flex flex-wrap items-center justify-between gap-2 border-t pt-3'>
              <Button type='button' size='sm' variant='outline' disabled={busy} onClick={() => inputRef.current?.click()} className='cursor-pointer gap-1.5'>
                {uploading ? <LoaderCircle className='size-3.5 animate-spin' /> : <Upload className='size-3.5' />}
                <span>{uploading ? 'Mengunggah...' : 'Ganti File'}</span>
              </Button>
              {!confirmDelete ? (
                <Button type='button' size='sm' variant='ghost' disabled={busy} onClick={() => setConfirmDelete(true)} className='cursor-pointer gap-1.5 text-destructive hover:text-destructive'><Trash2 className='size-3.5' /><span>Hapus Arsip</span></Button>
              ) : (
                <div className='flex items-center gap-1.5'>
                  <span className='text-xs text-destructive'>Yakin hapus?</span>
                  <Button type='button' size='sm' variant='outline' disabled={busy} onClick={() => setConfirmDelete(false)} className='cursor-pointer'>Batal</Button>
                  <Button type='button' size='sm' disabled={busy} onClick={() => void handleDelete()} className='cursor-pointer gap-1 bg-destructive text-white hover:bg-destructive/90'>{deleting && <LoaderCircle className='size-3.5 animate-spin' />}<span>Hapus</span></Button>
                </div>
              )}
            </div>
          </div>
        )}
        <div onDragOver={(e) => { e.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={onDrop} onClick={() => !busy && inputRef.current?.click()} className={cn('flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors', dragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/60 hover:bg-muted/40', busy && 'pointer-events-none opacity-60')}>
          <div className='flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary'>{uploading ? <LoaderCircle className='size-5 animate-spin' /> : <CloudUpload className='size-5' />}</div>
          <div className='space-y-0.5'>
            <p className='text-sm font-medium text-foreground'>{uploading ? 'Sedang mengunggah file...' : arsip ? 'Seret file baru ke sini untuk mengganti arsip' : 'Klik atau seret file arsip ke sini'}</p>
            <p className='text-xs text-muted-foreground'>PDF, DOC, DOCX, JPG, atau PNG — maksimal 10 MB</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
