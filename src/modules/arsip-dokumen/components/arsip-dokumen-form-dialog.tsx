'use client'

import { useEffect } from 'react'
import { Archive, Pencil } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import {
  ArsipDokumenForm,
  type ArsipDokumenFormValues,
} from './arsip-dokumen-form'
import type { ArsipDokumenDetail } from '../services/arsip-dokumen.service'

type ArsipDokumenFormDialogProps = {
  open: boolean
  mode: 'create' | 'edit'
  arsip?: ArsipDokumenDetail | null
  submitting?: boolean
  error?: string | null
  onOpenChange: (open: boolean) => void
  onSubmit: (values: ArsipDokumenFormValues) => Promise<void> | void
}

export function ArsipDokumenFormDialog({
  open,
  mode,
  arsip,
  submitting = false,
  error,
  onOpenChange,
  onSubmit,
}: ArsipDokumenFormDialogProps) {
  const isEdit = mode === 'edit'

  useEffect(() => {
    if (open && isEdit && !arsip) {
      onOpenChange(false)
    }
  }, [open, isEdit, arsip, onOpenChange])

  const defaultValues: ArsipDokumenFormValues | undefined = arsip
    ? {
        sumber: arsip.sumber,
        sumberDokumenId: arsip.sumberDokumenId ?? '',
        jenisDokumenId: arsip.jenisDokumen.id,
        nomorDokumen: arsip.nomorDokumen ?? '',
        judul: arsip.judul,
        tanggalDokumen: arsip.tanggalDokumen.slice(0, 10),
        metodeTandaTangan: arsip.metodeTandaTangan,
        keterangan: arsip.keterangan ?? '',
        file: null,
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
                <Archive className='size-5' />
              )}
            </div>
            <div className='min-w-0 space-y-1'>
              <DialogTitle>
                {isEdit ? 'Edit Arsip Dokumen' : 'Tambah Arsip Dokumen'}
              </DialogTitle>
              <DialogDescription>
                {isEdit
                  ? 'Perbarui metadata dokumen yang telah diarsipkan.'
                  : 'Pilih Surat Tugas yang akan dimasukkan ke dalam arsip.'}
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

        {(!isEdit || arsip) && (
          <ArsipDokumenForm
            key={`${mode}-${arsip?.id ?? 'new'}`}
            mode={mode}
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
