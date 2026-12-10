'use client'

import { useState, type DragEvent, type ReactNode } from 'react'
import {
  Archive,
  BadgeCheck,
  CalendarDays,
  Clock,
  CloudUpload,
  Download,
  FileImage,
  FileText,
  LoaderCircle,
  MapPin,
  Trash2,
  TriangleAlert,
  Upload,
  X,
  type LucideIcon,
} from 'lucide-react'
import { cn } from 'cn'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import type { DaftarPengeluaranRiilListItem } from '../types/daftar-pengeluaran-riil.type'

type DaftarPengeluaranRiilArsipDialogProps = {
  open: boolean
  item: DaftarPengeluaranRiilListItem | null
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

type ArsipFile = NonNullable<DaftarPengeluaranRiilListItem['fileArsip']>

const ACCEPTED_TYPES: readonly string[] = [
  'application/pdf',
  'image/jpeg',
  'image/png',
]

const ACCEPT_ATTRIBUTE = ACCEPTED_TYPES.join(',')
const MAX_FILE_SIZE = 4 * 1024 * 1024

const JENIS_LABEL: Record<string, string> = {
  'application/pdf': 'PDF',
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'application/msword': 'DOC',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    'DOCX',
}

const tanggalFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const waktuFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
})

function getArsipUrl(id: string, download = false) {
  return `/api/daftar-pengeluaran-riil/${id}/arsip${download ? '?download=1' : ''}`
}

function formatTanggal(value: string | Date) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '-'

  return tanggalFormatter.format(date)
}

function formatWaktu(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '-'

  return `${waktuFormatter.format(date)} WIB`
}

function formatUkuran(value: number | string) {
  const bytes = Number(value)

  if (!Number.isFinite(bytes) || bytes <= 0) return '-'

  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getJenis(mimeType: string) {
  return JENIS_LABEL[mimeType] ?? mimeType
}

function validateFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return 'Format file harus PDF, JPG, atau PNG.'
  }

  if (file.size === 0) {
    return 'File kosong.'
  }

  if (file.size > MAX_FILE_SIZE) {
    return 'Ukuran file maksimal 4 MB.'
  }

  return null
}

type ArsipHeadingProps = {
  icon: LucideIcon
  title: string
  description: string
  badge: ReactNode
}

function ArsipHeading({
  icon: Icon,
  title,
  description,
  badge,
}: ArsipHeadingProps) {
  return (
    <DialogHeader className='border-b bg-muted/20 px-6 py-5 pr-12'>
      <div className='flex items-start justify-between gap-3'>
        <div className='flex min-w-0 items-start gap-3'>
          <div className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm'>
            <Icon className='size-5' />
          </div>

          <div className='min-w-0 space-y-1'>
            <DialogTitle className='text-lg tracking-tight'>
              {title}
            </DialogTitle>
            <DialogDescription className='text-xs'>
              {description}
            </DialogDescription>
          </div>
        </div>

        {badge}
      </div>
    </DialogHeader>
  )
}

function DaftarSummary({ item }: { item: DaftarPengeluaranRiilListItem }) {
  return (
    <div className='space-y-3 rounded-xl border bg-muted/30 p-4'>
      <div className='min-w-0'>
        <p className='text-xs text-muted-foreground'>
          Daftar pengeluaran riil
        </p>
        <p className='mt-0.5 break-all text-sm font-semibold'>
          {item.nomorSpd}
        </p>
        <p className='mt-1 text-sm text-muted-foreground'>
          {item.namaPelaksana}
          {item.nipPelaksana ? ` · ${item.nipPelaksana}` : ''}
        </p>
      </div>

      <div className='flex flex-wrap gap-x-4 gap-y-1.5 border-t pt-3 text-xs text-muted-foreground'>
        <span className='inline-flex items-center gap-1.5'>
          <CalendarDays className='size-3.5' />
          {formatTanggal(item.tanggalSpd)}
        </span>
        <span className='inline-flex items-center gap-1.5'>
          <MapPin className='size-3.5' />
          {item.asal} ke {item.tujuan}
        </span>
      </div>
    </div>
  )
}

function FileTypeIcon({ mimeType }: { mimeType: string }) {
  return (
    <div className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
      {mimeType.startsWith('image/') ? (
        <FileImage className='size-5' />
      ) : (
        <FileText className='size-5' />
      )}
    </div>
  )
}

type ArsipDetailProps = {
  item: DaftarPengeluaranRiilListItem
  arsip: ArsipFile
  busy: boolean
  onBusyChange: (busy: boolean) => void
  onDone: () => void
}

function ArsipDetail({
  item,
  arsip,
  busy,
  onBusyChange,
  onDone,
}: ArsipDetailProps) {
  const [confirming, setConfirming] = useState(false)
  const [downloading, setDownloading] = useState(false)

  async function handleDownload() {
    setDownloading(true)

    try {
      const response = await fetch(getArsipUrl(item.id, true), {
        credentials: 'include',
      })

      if (!response.ok) {
        const result = await response.json().catch(() => null)

        throw new Error(
          result?.error?.message ?? 'Gagal mengunduh arsip.',
        )
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = arsip.namaFile

      document.body.appendChild(link)
      link.click()
      link.remove()

      URL.revokeObjectURL(url)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Gagal mengunduh arsip.',
      )
    } finally {
      setDownloading(false)
    }
  }

  async function handleDelete() {
    onBusyChange(true)

    try {
      const response = await fetch(getArsipUrl(item.id), {
        method: 'DELETE',
        credentials: 'include',
      })

      const result = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          result?.error?.message ?? 'Gagal menghapus arsip.',
        )
      }

      toast.success('Arsip daftar pengeluaran riil berhasil dihapus.')
      onDone()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Gagal menghapus arsip.',
      )
      setConfirming(false)
    } finally {
      onBusyChange(false)
    }
  }

  return (
    <>
      <ArsipHeading
        icon={Archive}
        title='Detail Arsip'
        description='Scan daftar pengeluaran riil yang sudah ditandatangani'
        badge={
          <Badge className='shrink-0 gap-1.5 px-3 py-1'>
            <BadgeCheck className='size-3.5' />
            Diarsipkan
          </Badge>
        }
      />

      <div className='space-y-4 px-6 py-5'>
        <DaftarSummary item={item} />

        <div className='rounded-xl border bg-card p-4'>
          <div className='flex items-center gap-3'>
            <FileTypeIcon mimeType={arsip.mimeType} />

            <div className='min-w-0 flex-1'>
              <p
                className='truncate text-sm font-semibold'
                title={arsip.namaFile}
              >
                {arsip.namaFile}
              </p>
              <p className='mt-0.5 text-xs text-muted-foreground'>
                {getJenis(arsip.mimeType)} · {formatUkuran(arsip.ukuran)}
              </p>
            </div>
          </div>

          <div className='mt-3 flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground'>
            <Clock className='size-3.5 shrink-0' />
            <span>Diunggah {formatWaktu(arsip.uploadedAt)}</span>
          </div>
        </div>
      </div>

      <div className='flex flex-col-reverse gap-2 border-t bg-muted/30 px-6 py-4 sm:flex-row sm:items-center sm:justify-between'>
        {confirming ? (
          <>
            <p className='flex items-start gap-2 text-sm text-destructive sm:max-w-[55%]'>
              <TriangleAlert className='mt-0.5 size-4 shrink-0' />
              <span>Hapus arsip? File akan dihapus permanen.</span>
            </p>

            <div className='flex flex-col-reverse gap-2 sm:flex-row'>
              <Button
                type='button'
                variant='outline'
                disabled={busy}
                onClick={() => setConfirming(false)}
              >
                Batal
              </Button>

              <Button
                type='button'
                variant='destructive'
                disabled={busy}
                onClick={handleDelete}
              >
                {busy ? (
                  <LoaderCircle className='size-4 animate-spin' />
                ) : (
                  <Trash2 className='size-4' />
                )}
                Ya, hapus arsip
              </Button>
            </div>
          </>
        ) : (
          <>
            <Button
              type='button'
              variant='ghost'
              className='text-destructive hover:text-destructive'
              disabled={busy || downloading}
              onClick={() => setConfirming(true)}
            >
              <Trash2 className='size-4' />
              Hapus Arsip
            </Button>

            <div className='flex flex-col-reverse gap-2 sm:flex-row'>
              <Button
                type='button'
                disabled={downloading}
                onClick={handleDownload}
              >
                {downloading ? (
                  <LoaderCircle className='size-4 animate-spin' />
                ) : (
                  <Download className='size-4' />
                )}
                Unduh Arsip
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  )
}

type ArsipUploadProps = {
  item: DaftarPengeluaranRiilListItem
  busy: boolean
  onBusyChange: (busy: boolean) => void
  onCancel: () => void
  onDone: () => void
}

function ArsipUpload({
  item,
  busy,
  onBusyChange,
  onCancel,
  onDone,
}: ArsipUploadProps) {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  function selectFile(files: FileList | null) {
    const selected = files?.[0]

    if (!selected) return

    const message = validateFile(selected)

    if (message) {
      setFile(null)
      setError(message)
      return
    }

    setFile(selected)
    setError(null)
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()

    if (!busy) setDragging(true)
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragging(false)

    if (!busy) selectFile(event.dataTransfer.files)
  }

  async function handleSubmit() {
    if (!file) {
      setError('Pilih file arsip terlebih dahulu.')
      return
    }

    const formData = new FormData()

    formData.set('file', file)
    onBusyChange(true)

    try {
      const response = await fetch(getArsipUrl(item.id), {
        method: 'POST',
        body: formData,
        credentials: 'include',
      })

      const result = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          result?.error?.message ?? 'Gagal mengunggah arsip.',
        )
      }

      toast.success('Arsip daftar pengeluaran riil berhasil diunggah.')
      onDone()
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Gagal mengunggah arsip.',
      )
    } finally {
      onBusyChange(false)
    }
  }

  return (
    <>
      <ArsipHeading
        icon={Upload}
        title='Unggah Arsip'
        description='Unggah scan daftar pengeluaran riil yang sudah ditandatangani'
        badge={
          <Badge variant='secondary' className='shrink-0 px-3 py-1'>
            Draft
          </Badge>
        }
      />

      <div className='space-y-4 px-6 py-5'>
        <DaftarSummary item={item} />

        {file ? (
          <div className='flex items-center gap-3 rounded-xl border bg-card p-4'>
            <FileTypeIcon mimeType={file.type} />

            <div className='min-w-0 flex-1'>
              <p className='truncate text-sm font-semibold' title={file.name}>
                {file.name}
              </p>
              <p className='mt-0.5 text-xs text-muted-foreground'>
                {getJenis(file.type)} · {formatUkuran(file.size)}
              </p>
            </div>

            <Button
              type='button'
              variant='ghost'
              size='icon'
              aria-label='Hapus file terpilih'
              disabled={busy}
              onClick={() => setFile(null)}
            >
              <X className='size-4' />
            </Button>
          </div>
        ) : (
          <label
            onDragOver={handleDragOver}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring',
              dragging
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 hover:bg-muted/40',
            )}
          >
            <div className='flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary'>
              <CloudUpload className='size-5' />
            </div>

            <p className='text-sm font-medium'>
              Seret file ke sini atau{' '}
              <span className='text-primary'>pilih file</span>
            </p>
            <p className='text-xs text-muted-foreground'>
              PDF, JPG, atau PNG · maksimal 4 MB
            </p>

            <input
              type='file'
              accept={ACCEPT_ATTRIBUTE}
              disabled={busy}
              className='sr-only'
              onChange={(event) => {
                selectFile(event.target.files)
                event.target.value = ''
              }}
            />
          </label>
        )}

        {error && (
          <p
            role='alert'
            className='flex items-center gap-2 text-sm text-destructive'
          >
            <TriangleAlert className='size-4 shrink-0' />
            {error}
          </p>
        )}

        <p className='text-xs text-muted-foreground'>
          Setelah diunggah, status daftar menjadi Diarsipkan.
        </p>
      </div>

      <div className='flex flex-col-reverse gap-2 border-t bg-muted/30 px-6 py-4 sm:flex-row sm:justify-end'>
        <Button
          type='button'
          variant='outline'
          disabled={busy}
          onClick={onCancel}
        >
          Batal
        </Button>

        <Button
          type='button'
          disabled={!file || busy}
          onClick={handleSubmit}
        >
          {busy ? (
            <LoaderCircle className='size-4 animate-spin' />
          ) : (
            <Upload className='size-4' />
          )}
          {busy ? 'Mengunggah...' : 'Unggah Arsip'}
        </Button>
      </div>
    </>
  )
}

export function DaftarPengeluaranRiilArsipDialog({
  open,
  item,
  onOpenChange,
  onSuccess,
}: DaftarPengeluaranRiilArsipDialogProps) {
  const [busy, setBusy] = useState(false)

  if (!item) return null

  const arsip = item.fileArsip ?? null

  function handleDone() {
    onSuccess?.()
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!busy) onOpenChange(nextOpen)
      }}
    >
      <DialogContent className='max-h-[92vh] w-full max-w-2xl gap-0 overflow-y-auto p-0'>
        {arsip ? (
          <ArsipDetail
            key={arsip.id}
            item={item}
            arsip={arsip}
            busy={busy}
            onBusyChange={setBusy}
            onDone={handleDone}
          />
        ) : (
          <ArsipUpload
            key={item.id}
            item={item}
            busy={busy}
            onBusyChange={setBusy}
            onCancel={() => onOpenChange(false)}
            onDone={handleDone}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
