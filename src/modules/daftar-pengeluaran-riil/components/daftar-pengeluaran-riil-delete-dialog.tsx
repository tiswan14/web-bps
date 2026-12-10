'use client'

import { Loader2, ReceiptText, Trash2 } from 'lucide-react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { formatRupiah } from '@/lib/format'

import type { DaftarPengeluaranRiilListItem } from '../types/daftar-pengeluaran-riil.type'

type DaftarPengeluaranRiilDeleteDialogProps = {
  open: boolean
  item: DaftarPengeluaranRiilListItem | null
  deleting: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function DaftarPengeluaranRiilDeleteDialog({
  open,
  item,
  deleting,
  onOpenChange,
  onConfirm,
}: DaftarPengeluaranRiilDeleteDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!deleting) onOpenChange(nextOpen)
      }}
    >
      <AlertDialogContent size='default' className='gap-5'>
        <AlertDialogHeader className='gap-3'>
          <AlertDialogMedia className='size-12 rounded-xl bg-destructive/10 text-destructive'>
            <Trash2 className='size-6' />
          </AlertDialogMedia>

          <div className='space-y-1.5'>
            <AlertDialogTitle className='text-lg font-semibold'>
              Hapus Daftar Pengeluaran Riil?
            </AlertDialogTitle>

            <AlertDialogDescription className='text-sm leading-relaxed'>
              Data yang dihapus tidak dapat dikembalikan.
            </AlertDialogDescription>
          </div>
        </AlertDialogHeader>

        {item && (
          <div className='space-y-3 rounded-xl border bg-muted/30 p-4'>
            <div className='flex items-start gap-3'>
              <div className='flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background'>
                <ReceiptText className='size-4 text-primary' />
              </div>

              <div className='min-w-0 flex-1 space-y-1'>
                <p className='text-xs text-muted-foreground'>Nomor SPD</p>
                <p className='break-all text-sm font-semibold'>{item.nomorSpd}</p>
              </div>
            </div>

            <div className='grid grid-cols-2 gap-3 border-t pt-3'>
              <div className='space-y-1'>
                <p className='text-xs text-muted-foreground'>Pelaksana</p>
                <p className='text-sm font-medium'>{item.namaPelaksana}</p>
              </div>

              <div className='space-y-1'>
                <p className='text-xs text-muted-foreground'>Jumlah</p>
                <p className='text-sm font-semibold tabular-nums text-primary'>
                  {formatRupiah(item.jumlah)}
                </p>
              </div>
            </div>
          </div>
        )}

        <AlertDialogFooter className='gap-2'>
          <AlertDialogCancel
            disabled={deleting}
            className='mt-0 w-full sm:w-auto'
          >
            Batal
          </AlertDialogCancel>

          <AlertDialogAction
            variant='destructive'
            disabled={deleting}
            onClick={(event) => {
              event.preventDefault()
              onConfirm()
            }}
            className='w-full gap-2 sm:w-auto'
          >
            {deleting ? (
              <>
                <Loader2 className='size-4 animate-spin' />
                Menghapus...
              </>
            ) : (
              <>
                <Trash2 className='size-4' />
                Hapus
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
