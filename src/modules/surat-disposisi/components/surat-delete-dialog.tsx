'use client'
import { LoaderCircle, Trash2, TriangleAlert, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

type SuratDeleteDialogProps = {
  open: boolean
  title: string
  description: string
  label: string
  sublabel: string
  deleting: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function SuratDeleteDialog({ open, title, description, label, sublabel, deleting, onOpenChange, onConfirm }: SuratDeleteDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-3xl'>
        <DialogHeader className='items-center text-center'>
          <div className='flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-8 ring-destructive/5'><Trash2 className='size-6' /></div>
          <DialogTitle className='pt-3'>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className='rounded-xl border bg-muted/40 p-3 text-sm'>
          <p className='break-all font-mono font-medium'>{label}</p>
          <p className='mt-1 line-clamp-2 text-muted-foreground'>{sublabel}</p>
        </div>
        <p className='flex items-center justify-center gap-1.5 text-xs text-destructive'><TriangleAlert className='size-3.5' />Tindakan ini tidak dapat dibatalkan.</p>
        <div className='grid grid-cols-2 gap-2'>
          <Button type='button' variant='outline' disabled={deleting} onClick={() => onOpenChange(false)} className='cursor-pointer gap-2'><X className='size-4' />Batal</Button>
          <Button type='button' variant='destructive' disabled={deleting} onClick={onConfirm} className='cursor-pointer gap-2'>
            {deleting ? <LoaderCircle className='size-4 animate-spin' /> : <Trash2 className='size-4' />}
            {deleting ? 'Menghapus...' : 'Ya, Hapus'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
