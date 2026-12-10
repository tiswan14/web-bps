'use client'

import { AlertCircle, Pencil, ReceiptText } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toDateInput } from '@/lib/format'

import { DaftarPengeluaranRiilForm } from './daftar-pengeluaran-riil-form'
import type { DaftarPengeluaranRiilFormValues } from '../schemas/daftar-pengeluaran-riil.schema'
import type {
  DaftarPengeluaranRiilListItem,
  PegawaiOption,
  PpkOption,
} from '../types/daftar-pengeluaran-riil.type'

type DaftarPengeluaranRiilFormDialogProps = {
  open: boolean
  mode: 'create' | 'edit'
  item?: DaftarPengeluaranRiilListItem | null
  pegawaiOptions: PegawaiOption[]
  ppkOptions: PpkOption[]
  optionsLoading: boolean
  optionsError: string | null
  submitting?: boolean
  error?: string | null
  onOpenChange: (open: boolean) => void
  onSubmit: (values: DaftarPengeluaranRiilFormValues) => Promise<void> | void
}

export function DaftarPengeluaranRiilFormDialog({
  open,
  mode,
  item,
  pegawaiOptions,
  ppkOptions,
  optionsLoading,
  optionsError,
  submitting = false,
  error,
  onOpenChange,
  onSubmit,
}: DaftarPengeluaranRiilFormDialogProps) {
  const isEdit = mode === 'edit'

  const defaultValues = item
    ? {
      pegawaiId: item.pegawaiId,
      ppkId: item.ppkId,
      nomorSpd: item.nomorSpd,
      tanggalSpd: toDateInput(item.tanggalSpd),
      asal: item.asal,
      tujuan: item.tujuan,
      jumlah: item.jumlah,
      tanggalDokumen: toDateInput(item.tanggalDokumen),
    }
    : undefined

  // Pelaksana atau PPK yang sudah tidak ada di daftar pilihan (nonaktif,
  // bukan PPK lagi) tetap tampil sebagai pilihan saat edit.
  const fallbackPelaksana = item
    ? { id: item.pegawaiId, nama: item.namaPelaksana, nipBaru: item.nipPelaksana }
    : undefined

  const fallbackPpk = item
    ? { id: item.ppkId, nama: item.namaPpk, nipBaru: item.nipPpk }
    : undefined

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!submitting) onOpenChange(nextOpen)
      }}
    >
      <DialogContent className='max-h-[90dvh] gap-0 overflow-y-auto rounded-2xl border bg-background p-0 shadow-xl sm:max-w-3xl'>
        <div className='border-b px-6 py-5'>
          <DialogHeader>
            <div className='flex items-start gap-4'>
              <div className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm'>
                {isEdit ? (
                  <Pencil className='size-5' />
                ) : (
                  <ReceiptText className='size-5' />
                )}
              </div>

              <div className='min-w-0 flex-1 space-y-2'>
                <div className='flex flex-wrap items-center gap-2'>
                  <DialogTitle className='text-lg font-semibold tracking-tight'>
                    {isEdit
                      ? 'Edit Daftar Pengeluaran Riil'
                      : 'Buat Daftar Pengeluaran Riil'}
                  </DialogTitle>

                  <span className='rounded-md bg-primary/10 px-2 py-1 text-[11px] font-medium text-primary'>
                    {isEdit ? 'Mode Edit' : 'Dokumen Baru'}
                  </span>
                </div>

                <DialogDescription className='text-sm leading-relaxed'>
                  Pernyataan biaya transport lokal perjalanan dinas dalam kota
                  yang tidak memiliki bukti pengeluaran.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className='space-y-5 px-6 py-6'>
          {error && (
            <div
              role='alert'
              className='flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive'
            >
              <AlertCircle className='mt-0.5 size-4 shrink-0' />
              <div className='min-w-0 space-y-0.5'>
                <p className='font-medium'>Terjadi kesalahan</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {open && (!isEdit || item) && (
            <DaftarPengeluaranRiilForm
              key={`${mode}-${item?.id ?? 'new'}`}
              defaultValues={defaultValues}
              pegawaiOptions={pegawaiOptions}
              ppkOptions={ppkOptions}
              fallbackPelaksana={fallbackPelaksana}
              fallbackPpk={fallbackPpk}
              optionsLoading={optionsLoading}
              optionsError={optionsError}
              submitting={submitting}
              onSubmit={onSubmit}
              onCancel={() => onOpenChange(false)}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
