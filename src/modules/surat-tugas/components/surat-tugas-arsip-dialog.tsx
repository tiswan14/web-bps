
'use client'

import {
  Archive,
  CheckCircle2,
  FileCheck2,
  FileText,
  HardDrive,
  LoaderCircle,
  UploadCloud,
  X,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import type { SuratTugas } from '../services/surat-tugas.service'
import { useRef, useState, ChangeEvent } from 'react'

type Props = {
  open: boolean
  suratTugas: SuratTugas | null
  busy?: boolean
  onUpload: (file: File) => Promise<void> | void
  onOpenChange: (open: boolean) => void
}

const MAX_FILE_SIZE = 10 * 1024 * 1024

const ACCEPTED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
]

const ACCEPTED_EXTENSIONS = '.pdf,.doc,.docx,.jpg,.jpeg,.png'

const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png']

function formatUkuran(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function SuratTugasArsipDialog({
  open,
  suratTugas,
  busy = false,
  onUpload,
  onOpenChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setFile(null)
      setFileError(null)
    }

    onOpenChange(nextOpen)
  }
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0]

    event.target.value = ''

    if (!selectedFile) return

    const extension = selectedFile.name.split('.').pop()?.toLowerCase()

    if (
      !ACCEPTED_TYPES.includes(selectedFile.type) &&
      !ALLOWED_EXTENSIONS.includes(extension ?? '')
    ) {
      setFileError('Format file tidak didukung.')
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFileError('Ukuran file maksimal 10 MB.')
      return
    }

    setFileError(null)
    setFile(selectedFile)
  }

  async function handleSubmit() {
    if (!file || busy) return

    await onUpload(file)
  }

  if (!suratTugas) return null

  const isReplacement = suratTugas.fileArsip !== null

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='grid max-h-[90vh] min-w-0 grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden p-0 sm:max-w-125'>
        <DialogHeader className='border-b bg-muted/20 px-6 py-5'>
          <div className='flex items-start gap-3'>
            <div className='flex size-11 shrink-0 items-center justify-center rounded-xl border bg-background text-primary shadow-sm'>
              <Archive className='size-5' />
            </div>

            <div className='min-w-0 space-y-1'>
              <DialogTitle className='text-base font-semibold'>
                {isReplacement ? 'Edit Arsip Surat' : 'Arsipkan Surat Tugas'}
              </DialogTitle>

              <DialogDescription className='text-sm leading-relaxed'>
                {isReplacement
                  ? 'Ganti dokumen arsip dengan file terbaru.'
                  : 'Unggah dokumen surat tugas yang telah ditandatangani.'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className='w-full min-w-0 space-y-5 overflow-y-auto px-6 py-5'>
          <div className='space-y-1.5'>
            <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
              Informasi Surat
            </p>

            <div className='rounded-xl border bg-muted/20 p-3.5'>
              <p className='text-xs text-muted-foreground'>
                Nomor Surat Tugas
              </p>
              <p className='mt-1 break-all text-sm font-semibold'>
                {suratTugas.nomorSurat}
              </p>
            </div>
          </div>

          {isReplacement && (
            <div className='space-y-2'>
              <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                Arsip Saat Ini
              </p>

              <div className='flex items-center gap-3 rounded-xl border p-3'>
                <div className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted'>
                  <FileCheck2 className='size-5 text-muted-foreground' />
                </div>

                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>
                    {suratTugas.fileArsip?.namaFile}
                  </p>
                  <p className='mt-0.5 text-xs text-muted-foreground'>
                    {formatUkuran(suratTugas.fileArsip?.ukuran ?? 0)}
                  </p>
                </div>

                <CheckCircle2 className='size-4 shrink-0 text-emerald-600' />
              </div>
            </div>
          )}

          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                {isReplacement ? 'Dokumen Pengganti' : 'Dokumen Arsip'}
              </p>
              <span className='text-xs text-muted-foreground'>
                Maks. 10 MB
              </span>
            </div>

            <button
              type='button'
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className='group flex w-full flex-col items-center justify-center rounded-xl border border-dashed bg-muted/10 px-5 py-7 text-center transition-colors hover:border-primary/50 hover:bg-muted/40 disabled:pointer-events-none disabled:opacity-60'
            >
              <div className='mb-3 flex size-12 items-center justify-center rounded-xl border bg-background shadow-sm transition-colors group-hover:border-primary/30'>
                <UploadCloud className='size-6 text-muted-foreground transition-colors group-hover:text-primary' />
              </div>

              <p className='text-sm font-semibold'>
                Klik untuk memilih dokumen
              </p>
              <p className='mt-1 text-xs text-muted-foreground'>
                PDF, DOC, DOCX, JPG, atau PNG
              </p>
            </button>

            <input
              ref={inputRef}
              type='file'
              accept={`${ACCEPTED_TYPES.join(',')},${ACCEPTED_EXTENSIONS}`}
              className='hidden'
              disabled={busy}
              onChange={handleFileChange}
            />

            {file && (
              <div className='flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-xl border bg-background p-3'>
                <div className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
                  <FileText className='size-5' />
                </div>

                <div className='min-w-0 flex-1 overflow-hidden'>
                  <p
                    className='overflow-hidden text-ellipsis whitespace-nowrap text-sm font-medium'
                    title={file.name}
                  >
                    {file.name}
                  </p>

                  <div className='mt-1 flex items-center gap-1.5 text-xs text-muted-foreground'>
                    <HardDrive className='size-3 shrink-0' />
                    {formatUkuran(file.size)}
                  </div>
                </div>

                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='size-8 shrink-0'
                  disabled={busy}
                  onClick={() => {
                    setFile(null)
                    setFileError(null)
                  }}
                  aria-label='Hapus pilihan file'
                >
                  <X className='size-4' />
                </Button>
              </div>
            )}

            {fileError && (
              <p role='alert' className='text-xs text-destructive'>
                {fileError}
              </p>
            )}
          </div>
        </div>

        <DialogFooter className='shrink-0 border-t bg-muted/20 px-6 py-4 sm:justify-between'>
          <Button
            type='button'
            variant='outline'
            disabled={busy}
            onClick={() => handleOpenChange(false)}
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
              <Archive className='size-4' />
            )}
            {busy
              ? 'Menyimpan...'
              : isReplacement
                ? 'Ganti Arsip'
                : 'Simpan Arsip'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
