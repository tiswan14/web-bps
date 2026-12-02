'use client'

import { FilePlus2, Pencil } from 'lucide-react'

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
      }
    : undefined

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!submitting) onOpenChange(nextOpen)
      }}
    >
      <DialogContent className='max-h-[92vh] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader className='pr-8'>
          <div className='flex items-center gap-3'>
            <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
              {isEdit ? (
                <Pencil className='size-5' />
              ) : (
                <FilePlus2 className='size-5' />
              )}
            </div>

            <div className='min-w-0 space-y-1'>
              <DialogTitle>
                {isEdit ? 'Edit Surat Pernyataan' : 'Buat Surat Pernyataan'}
              </DialogTitle>

              <DialogDescription>
                {isEdit
                  ? 'Perbarui informasi surat pernyataan perjalanan dinas.'
                  : 'Lengkapi informasi untuk membuat surat pernyataan perjalanan dinas.'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {error && (
          <div
            role='alert'
            className='rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive'
          >
            {error}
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
