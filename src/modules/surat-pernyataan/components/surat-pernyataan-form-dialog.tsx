'use client'

import { AlertCircle, FilePlus2, Pencil } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { SuratPernyataanForm } from './surat-pernyataan-form'
import type { SuratPernyataanFormValues } from '../schemas/surat-pernyataan.schema'
import type { SuratPernyataanListItem } from '../types/surat-pernyataan.type'

type SuratPernyataanFormDialogProps = {
  open: boolean
  mode: 'create' | 'edit'
  item?: SuratPernyataanListItem | null
  submitting?: boolean
  error?: string | null
  onOpenChange: (open: boolean) => void
  onSubmit: (values: SuratPernyataanFormValues) => Promise<void> | void
}

function toDateInput(value: string | Date) {
  if (typeof value === 'string') return value.slice(0, 10)

  return value.toISOString().slice(0, 10)
}

export function SuratPernyataanFormDialog({
  open,
  mode,
  item,
  submitting = false,
  error,
  onOpenChange,
  onSubmit,
}: SuratPernyataanFormDialogProps) {
  const isEdit = mode === 'edit'

  const defaultValues = item
    ? {
        pegawaiId: item.pegawaiId,
        nomorSurat: item.nomorSurat,
        jenisPerjalanan: item.jenisPerjalanan,
        tanggalPelaksanaan: toDateInput(item.tanggalPelaksanaan),
        tanggalSurat: toDateInput(item.tanggalSurat),
        keterangan: item.keterangan ?? '',
      }
    : undefined

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!submitting) onOpenChange(nextOpen)
      }}
    >
      <DialogContent className='max-h-[90dvh] gap-6 overflow-y-auto rounded-2xl border bg-background p-5 shadow-xl sm:max-w-2xl sm:p-6'>
        <DialogHeader className='pr-8'>
          <div className='flex items-start gap-4'>
            <div className='flex size-12 shrink-0 items-center justify-center rounded-xl border bg-muted/50 text-primary'>
              {isEdit ? (
                <Pencil className='size-5' />
              ) : (
                <FilePlus2 className='size-5' />
              )}
            </div>

            <div className='min-w-0 space-y-1.5 pt-0.5'>
              <DialogTitle className='text-lg font-semibold tracking-tight'>
                {isEdit ? 'Edit Surat Pernyataan' : 'Buat Surat Pernyataan'}
              </DialogTitle>

              <DialogDescription className='text-sm leading-relaxed'>
                {isEdit
                  ? 'Perbarui identitas pelaksana dan informasi surat pernyataan perjalanan dinas.'
                  : 'Lengkapi identitas pelaksana dan informasi surat pernyataan perjalanan dinas.'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {error && (
          <div
            role='alert'
            className='flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive'
          >
            <AlertCircle className='mt-0.5 size-4 shrink-0' />
            <p className='min-w-0'>{error}</p>
          </div>
        )}

        {open && (!isEdit || item) && (
          <SuratPernyataanForm
            key={`${mode}-${item?.id ?? 'new'}`}
            defaultValues={defaultValues}
            submitting={submitting}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
