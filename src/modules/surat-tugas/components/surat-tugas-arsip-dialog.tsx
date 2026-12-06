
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
  Lock,
  Trash2,
  TriangleAlert,
  Upload,
  UsersRound,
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

import {
  getSuratTugasArsipUrl,
  type SuratTugas,
} from '../services/surat-tugas.service'

type SuratTugasArsipDialogProps = {
  open: boolean
  suratTugas: SuratTugas | null
  busy?: boolean
  onUpload: (file: File) => Promise<void> | void
  onDelete?: () => Promise<void> | void
  onOpenChange: (open: boolean) => void
}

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

function formatTanggal(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '-'

  return tanggalFormatter.format(date)
}

function formatWaktu(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '-'

  return `${waktuFormatter.format(date)} WIB`
}

function formatUkuran(bytes: number) {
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
    <DialogHeader className='shrink-0 border-b bg-muted/20 px-6 py-5 pr-12'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex min-w-0 items-start gap-3'>
          <div className='flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm'>
            <Icon className='size-6' />
          </div>

          <div className='min-w-0'>
            <div className='mb-1 flex items-center gap-2'>
              <span className='text-[10px] font-semibold uppercase tracking-[0.16em] text-primary'>
                Administrasi
              </span>
              <span className='size-1 rounded-full bg-muted-foreground/50' />
              <span className='text-[10px] text-muted-foreground'>
                Dokumen penugasan
              </span>
            </div>

            <DialogTitle className='text-xl tracking-tight'>
              {title}
            </DialogTitle>

            <DialogDescription className='mt-1 text-xs'>
              {description}
            </DialogDescription>
          </div>
        </div>

        {badge}
      </div>
    </DialogHeader>
  )
}

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon
  title: string
  description: string
}) {
  return (
    <div className='mb-4 flex items-start gap-3'>
      <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
        <Icon className='size-5' />
      </div>

      <div className='min-w-0'>
        <h3 className='font-semibold tracking-tight'>{title}</h3>
        <p className='mt-0.5 text-xs text-muted-foreground'>
          {description}
        </p>
      </div>
    </div>
  )
}

function SuratSummary({ suratTugas }: { suratTugas: SuratTugas }) {
  return (
    <section className='rounded-xl border bg-card p-4'>
      <div className='mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
        <FileText className='size-3.5' />
        Identitas surat tugas
      </div>

      <p className='break-all text-base font-semibold tracking-tight'>
        {suratTugas.nomorSurat}
      </p>

      <p className='mt-1 line-clamp-2 text-sm text-muted-foreground'>
        {suratTugas.tujuan}
      </p>

      <div className='mt-4 grid gap-3 border-t pt-3 sm:grid-cols-2'>
        <div className='flex items-center gap-2 text-xs text-muted-foreground'>
          <CalendarDays className='size-3.5 shrink-0' />
          <span>
            Pelaksanaan: {formatTanggal(suratTugas.tanggalPelaksanaan)}
          </span>
        </div>

        <div className='flex items-center gap-2 text-xs text-muted-foreground'>
          <UsersRound className='size-3.5 shrink-0' />
          <span>{suratTugas.peserta.length} peserta</span>
        </div>
      </div>
    </section>
  )
}

function FileTypeIcon({ mimeType }: { mimeType: string }) {
  return (
    <div className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
      {mimeType.startsWith('image/') ? (
        <FileImage className='size-5' />
      ) : (
        <FileText className='size-5' />
      )}
    </div>
  )
}

type ArsipDetailProps = {
  suratTugas: SuratTugas
  arsip: NonNullable<SuratTugas['fileArsip']>
  busy: boolean
  onDelete?: () => Promise<void> | void
}

function ArsipDetail({
  suratTugas,
  arsip,
  busy,
  onDelete,
}: ArsipDetailProps) {
  const [confirming, setConfirming] = useState(false)
  const [downloading, setDownloading] = useState(false)


  async function handleDownload() {
    setDownloading(true)

    try {
      const response = await fetch(
        getSuratTugasArsipUrl(suratTugas.id, true),
        { credentials: 'include' },
      )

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
    try {
      await onDelete?.()
    } finally {
      setConfirming(false)
    }
  }

  return (
    <>
      <ArsipHeading
        icon={Archive}
        title='Detail Arsip'
        description='Informasi dokumen yang sudah ditandatangani dan diarsipkan'
        badge={
          <Badge className='w-fit shrink-0 gap-1.5 px-3 py-1'>
            <BadgeCheck className='size-3.5' />
            Diarsipkan
          </Badge>
        }
      />

      <div className='max-h-[calc(90vh-185px)] space-y-5 overflow-y-auto p-6'>
        <SuratSummary suratTugas={suratTugas} />

        <section className='rounded-xl border bg-card p-5'>
          <SectionHeading
            icon={Archive}
            title='Informasi Arsip'
            description='Detail file dokumen yang tersimpan'
          />

          <div className='rounded-xl border bg-muted/20 p-4'>
            <div className='flex min-w-0 items-center gap-3'>
              <FileTypeIcon mimeType={arsip.mimeType} />

              <div className='min-w-0 flex-1'>
                <p
                  className='break-all text-sm font-semibold'
                  title={arsip.namaFile}
                >
                  {arsip.namaFile}
                </p>

                <p className='mt-1 text-xs text-muted-foreground'>
                  {getJenis(arsip.mimeType)} · {formatUkuran(arsip.ukuran)}
                </p>
              </div>
            </div>

            <div className='mt-4 flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground'>
              <Clock className='size-3.5 shrink-0' />
              <span>Diunggah {formatWaktu(arsip.uploadedAt)}</span>
            </div>
          </div>
        </section>

        <div className='flex items-start gap-2 rounded-xl border bg-muted/20 p-3 text-xs text-muted-foreground'>
          <Lock className='mt-0.5 size-3.5 shrink-0' />
          <span>
            Surat terkunci selama berstatus Diarsipkan. Untuk mengubah
            dokumen, hapus arsip terlebih dahulu.
          </span>
        </div>
      </div>

      <div className='flex shrink-0 flex-col-reverse gap-2 border-t bg-muted/20 px-6 py-4 sm:flex-row sm:items-center sm:justify-between'>
        {confirming ? (
          <>
            <p className='flex items-start gap-2 text-sm text-destructive sm:max-w-[55%]'>
              <TriangleAlert className='mt-0.5 size-4 shrink-0' />
              <span>
                Hapus arsip? Surat kembali menjadi draft dan file dihapus
                permanen.
              </span>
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
  suratTugas: SuratTugas
  busy: boolean
  onUpload: (file: File) => Promise<void> | void
  onCancel: () => void
}

function ArsipUpload({
  suratTugas,
  busy,
  onUpload,
  onCancel,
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

    await onUpload(file)
  }

  return (
    <>
      <ArsipHeading
        icon={Upload}
        title='Unggah Arsip'
        description='Unggah scan surat tugas yang sudah ditandatangani'
        badge={
          <Badge variant='secondary' className='w-fit shrink-0 gap-1.5 px-3 py-1'>
            Draft
          </Badge>
        }
      />

      <div className='max-h-[calc(90vh-185px)] space-y-5 overflow-y-auto p-6'>
        <SuratSummary suratTugas={suratTugas} />

        <section className='rounded-xl border bg-card p-5'>
          <SectionHeading
            icon={CloudUpload}
            title='Unggah Dokumen'
            description='Pilih file hasil pemindaian surat tugas'
          />

          {file ? (
            <div className='flex min-w-0 items-center gap-3 rounded-xl border bg-muted/20 p-4'>
              <FileTypeIcon mimeType={file.type} />

              <div className='min-w-0 flex-1'>
                <p className='break-all text-sm font-semibold' title={file.name}>
                  {file.name}
                </p>

                <p className='mt-1 text-xs text-muted-foreground'>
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
                'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring',
                dragging
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50 hover:bg-muted/40',
              )}
            >
              <div className='flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary'>
                <CloudUpload className='size-6' />
              </div>

              <div>
                <p className='text-sm font-semibold'>
                  Seret file ke sini atau{' '}
                  <span className='text-primary'>pilih file</span>
                </p>

                <p className='mt-1 text-xs text-muted-foreground'>
                  PDF, JPG, atau PNG · maksimal 4 MB
                </p>
              </div>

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
              className='mt-3 flex items-center gap-2 text-sm text-destructive'
            >
              <TriangleAlert className='size-4 shrink-0' />
              {error}
            </p>
          )}
        </section>

        <div className='flex items-start gap-2 rounded-xl border bg-muted/20 p-3 text-xs text-muted-foreground'>
          <Lock className='mt-0.5 size-3.5 shrink-0' />
          <span>
            Setelah diunggah, status surat menjadi Diarsipkan dan tidak dapat
            diubah atau dihapus.
          </span>
        </div>
      </div>

      <div className='flex shrink-0 flex-col-reverse gap-2 border-t bg-muted/20 px-6 py-4 sm:flex-row sm:justify-end'>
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

export function SuratTugasArsipDialog({
  open,
  suratTugas,
  busy = false,
  onUpload,
  onDelete,
  onOpenChange,
}: SuratTugasArsipDialogProps) {
  if (!suratTugas) return null

  const arsip = suratTugas.fileArsip

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!busy) onOpenChange(nextOpen)
      }}
    >
      <DialogContent className='max-h-[90vh] gap-0 overflow-hidden p-0 sm:max-w-3xl'>
        {arsip ? (
          <ArsipDetail
            key={arsip.id}
            suratTugas={suratTugas}
            arsip={arsip}
            busy={busy}
            onDelete={onDelete}
          />
        ) : (
          <ArsipUpload
            key={suratTugas.id}
            suratTugas={suratTugas}
            busy={busy}
            onUpload={onUpload}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
