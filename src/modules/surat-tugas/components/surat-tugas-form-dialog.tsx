'use client'

import { useEffect } from 'react'
import { FilePlus2, Pencil } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { SuratTugasForm } from './surat-tugas-form'
import type { SuratTugasFormValues } from '../schemas/surat-tugas.schema'
import type { SuratTugas } from '../services/surat-tugas.service'

type SuratTugasFormDialogProps = {
  open: boolean
  mode: 'create' | 'edit'
  suratTugas?: SuratTugas | null
  submitting?: boolean
  error?: string | null
  onOpenChange: (open: boolean) => void
  onSubmit: (values: SuratTugasFormValues) => Promise<void> | void
}

function toDateInput(value: string) {
  return value.slice(0, 10)
}

export function SuratTugasFormDialog({
  open,
  mode,
  suratTugas,
  submitting = false,
  error,
  onOpenChange,
  onSubmit,
}: SuratTugasFormDialogProps) {
  const isEdit = mode === 'edit'

  useEffect(() => {
    if (open && isEdit && !suratTugas) {
      onOpenChange(false)
    }
  }, [open, isEdit, suratTugas, onOpenChange])

  const defaultValues = suratTugas
    ? {
      nomorSurat: suratTugas.nomorSurat,
      tanggalSurat: toDateInput(suratTugas.tanggalSurat),
      menimbang: suratTugas.menimbang,
      mengingat: suratTugas.mengingat,
      tujuan: suratTugas.tujuan,
      tanggalPelaksanaan: toDateInput(suratTugas.tanggalPelaksanaan),
      lokasiPelaksanaan: suratTugas.lokasiPelaksanaan,
      namaPenandatangan: suratTugas.namaPenandatangan,
      jabatanPenandatangan: suratTugas.jabatanPenandatangan,
      peserta: suratTugas.peserta.map((item) => ({
        jenisPeserta: item.jenisPeserta,
        pegawaiId: item.pegawaiId,
        mitraId: item.mitraId,
        jabatan: item.jabatan,
        wilayahTugas: item.asalKecamatan ?? '',
      })),
    }
    : undefined

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!submitting) onOpenChange(nextOpen)
      }}
    >
      <DialogContent className='max-h-[92vh] overflow-y-auto sm:max-w-4xl'>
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
                {isEdit ? 'Edit Surat Tugas' : 'Buat Surat Tugas'}
              </DialogTitle>
              <DialogDescription>
                {isEdit
                  ? 'Perbarui informasi surat dan daftar peserta penugasan.'
                  : 'Lengkapi informasi surat dan tentukan peserta yang diberi tugas.'}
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

        {(!isEdit || suratTugas) && (
          <SuratTugasForm
            key={`${mode}-${suratTugas?.id ?? 'new'}`}
            defaultValues={defaultValues}
            existingParticipants={suratTugas?.peserta}
            submitting={submitting}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
