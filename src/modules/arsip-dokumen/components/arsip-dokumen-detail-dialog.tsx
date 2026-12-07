'use client'

import {
  FileText,
  HardDrive,
  UserRound,
} from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

import type { ArsipDokumenDetail } from '../services/arsip-dokumen.service'

type ArsipDokumenDetailDialogProps = {
  open: boolean
  arsip: ArsipDokumenDetail | null
  onOpenChange: (open: boolean) => void
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const numberFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 2,
})

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '-'
  }

  return dateFormatter.format(date)
}

function formatFileSize(value: string) {
  const size = Number(value)

  if (!Number.isFinite(size) || size < 0) {
    return '-'
  }

  if (size < 1024) {
    return `${numberFormatter.format(size)} B`
  }

  if (size < 1024 ** 2) {
    return `${numberFormatter.format(size / 1024)} KB`
  }

  if (size < 1024 ** 3) {
    return `${numberFormatter.format(size / 1024 ** 2)} MB`
  }

  return `${numberFormatter.format(size / 1024 ** 3)} GB`
}

function DetailItem({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className='space-y-1'>
      <p className='text-xs text-muted-foreground'>{label}</p>
      <p className='text-sm font-medium wrap-break-word'>{value}</p>
    </div>
  )
}

export function ArsipDokumenDetailDialog({
  open,
  arsip,
  onOpenChange,
}: ArsipDokumenDetailDialogProps) {
  if (!arsip) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[85vh] overflow-y-auto sm:max-w-3xl'>
        <DialogHeader>
          <div className='mb-2 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary'>
            <FileText className='size-5' />
          </div>

          <DialogTitle>Detail Arsip Dokumen</DialogTitle>
          <DialogDescription>
            Informasi lengkap dokumen yang tersimpan dalam arsip SIMARLIN.
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-5'>
          <section className='space-y-3'>
            <h3 className='text-sm font-semibold'>Informasi Dokumen</h3>

            <div className='grid gap-4 sm:grid-cols-2'>
              <DetailItem
                label='Judul Dokumen'
                value={arsip.judul}
              />
              <DetailItem
                label='Nomor Dokumen'
                value={arsip.nomorDokumen || '-'}
              />
              <DetailItem
                label='Jenis Dokumen'
                value={`${arsip.jenisDokumen.nama} (${arsip.jenisDokumen.kode})`}
              />
              <DetailItem
                label='Tanggal Dokumen'
                value={formatDate(arsip.tanggalDokumen)}
              />
              <DetailItem
                label='Tanggal Diarsipkan'
                value={formatDate(arsip.tanggalArsip)}
              />
              <DetailItem
                label='Metode Tanda Tangan'
                value={{
                  MANUAL: 'Manual',
                  ELEKTRONIK: 'Elektronik',
                  TIDAK_DICANTUMKAN: 'Tidak dicantumkan',
                }[arsip.metodeTandaTangan]}
              />
            </div>

            <div className='flex flex-wrap gap-2'>
              <Badge variant='secondary'>
                {arsip.sumber === 'MODUL_SIMARLIN'
                  ? 'Dari Modul SIMARLIN'
                  : 'Unggah Manual'}
              </Badge>
            </div>

            {arsip.keterangan && (
              <div className='space-y-1'>
                <p className='text-xs text-muted-foreground'>Keterangan</p>
                <p className='rounded-lg bg-muted/50 p-3 text-sm whitespace-pre-wrap'>
                  {arsip.keterangan}
                </p>
              </div>
            )}
          </section>

          <Separator />

          <section className='space-y-3'>
            <div className='flex items-center gap-2'>
              <HardDrive className='size-4 text-muted-foreground' />
              <h3 className='text-sm font-semibold'>File Dokumen</h3>
            </div>

            <div className='rounded-lg border p-3'>
              <p className='break-all text-sm font-medium'>
                {arsip.googleDriveFileName}
              </p>

              <div className='mt-3 grid gap-3 sm:grid-cols-2'>
                <DetailItem
                  label='Format File'
                  value={arsip.googleDriveMimeType}
                />
                <DetailItem
                  label='Ukuran File'
                  value={formatFileSize(arsip.googleDriveFileSize)}
                />
              </div>
            </div>
          </section>

          <Separator />

          <section className='space-y-3'>
            <div className='flex items-center gap-2'>
              <UserRound className='size-4 text-muted-foreground' />
              <h3 className='text-sm font-semibold'>Informasi Pengarsip</h3>
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <DetailItem
                label='Nama Pengguna'
                value={arsip.createdBy.pegawai?.nama ?? arsip.createdBy.username}
              />
              <DetailItem
                label='Jabatan'
                value={arsip.createdBy.pegawai?.jabatan ?? '-'}
              />
            </div>
          </section>

          {arsip.sumberModul && (
            <>
              <Separator />

              <section className='space-y-3'>
                <h3 className='text-sm font-semibold'>
                  Referensi Dokumen Sumber
                </h3>

                <div className='grid gap-4 sm:grid-cols-2'>
                  <DetailItem
                    label='Modul Sumber'
                    value={arsip.sumberModul}
                  />

                  <DetailItem
                    label='ID Dokumen Sumber'
                    value={arsip.sumberDokumenId ?? '-'}
                  />
                </div>
              </section>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
