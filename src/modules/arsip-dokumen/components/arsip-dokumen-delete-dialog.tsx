'use client'

import { Loader2 } from 'lucide-react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import type { ArsipDokumenListItem } from '../services/arsip-dokumen.service'

type ArsipDokumenDeleteDialogProps = {
  open: boolean
  arsip: ArsipDokumenListItem | null
  deleting?: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => Promise<void> | void
}

export function ArsipDokumenDeleteDialog({
  open,
  arsip,
  deleting = false,
  onOpenChange,
  onConfirm,
}: ArsipDokumenDeleteDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!deleting) {
          onOpenChange(nextOpen)
        }
      }}
    >
      <AlertDialogContent size='sm'>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus Arsip Dokumen</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin menghapus arsip{' '}
            <span className='font-medium text-foreground'>
              {arsip?.judul ?? 'ini'}
            </span>
            ? File di Google Drive dan data arsip akan dihapus secara permanen.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            disabled={deleting}
            onClick={(event) => {
              event.preventDefault()
              void onConfirm()
            }}
          >
            {deleting && <Loader2 className='mr-2 size-4 animate-spin' />}
            {deleting ? 'Menghapus...' : 'Hapus'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
