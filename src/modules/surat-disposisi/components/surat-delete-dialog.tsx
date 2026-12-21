'use client'
import { Loader2, Mail, Trash2 } from 'lucide-react'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogMedia, AlertDialogTitle } from '@/components/ui/alert-dialog'

type SuratDeleteDialogProps = {
  open: boolean
  title: string
  description: string
  label: string
  sublabel?: string
  deleting: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function SuratDeleteDialog({ open, title, description, label, sublabel, deleting, onOpenChange, onConfirm }: SuratDeleteDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => { if (!deleting) onOpenChange(next) }}>
      <AlertDialogContent size='default' className='gap-5'>
        <AlertDialogHeader className='gap-3'>
          <AlertDialogMedia className='size-12 rounded-xl bg-destructive/10 text-destructive'><Trash2 className='size-6' /></AlertDialogMedia>
          <div className='space-y-1.5'>
            <AlertDialogTitle className='text-lg font-semibold'>{title}</AlertDialogTitle>
            <AlertDialogDescription className='text-sm leading-relaxed'>{description}</AlertDialogDescription>
          </div>
        </AlertDialogHeader>
        {label && (
          <div className='flex items-start gap-3 rounded-xl border bg-muted/40 p-3.5'>
            <div className='flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background'><Mail className='size-4 text-primary' /></div>
            <div className='min-w-0 space-y-0.5'>
              <p className='truncate text-sm font-medium text-foreground'>{label}</p>
              {sublabel && <p className='line-clamp-2 text-xs text-muted-foreground'>{sublabel}</p>}
            </div>
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting} className='cursor-pointer'>Batal</AlertDialogCancel>
          <AlertDialogAction disabled={deleting} onClick={(e) => { e.preventDefault(); onConfirm() }} className='cursor-pointer gap-2 bg-destructive text-white hover:bg-destructive/90'>
            {deleting && <Loader2 className='size-4 animate-spin' />}
            <span>{deleting ? 'Menghapus...' : 'Ya, Hapus'}</span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
