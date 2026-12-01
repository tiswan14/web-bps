'use client'

import { useState } from 'react'
import { Landmark, Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { PengelolaAnggaranForm } from './pengelola-anggaran-form'
import { createPengelolaAnggaran } from '../services/pengelola-anggaran-mutation.service'

import type { CreatePengelolaAnggaranPayload } from '../services/pengelola-anggaran-mutation.service'

type PengelolaAnggaranFormDialogProps = {
  onSuccess: () => void
}

export function PengelolaAnggaranFormDialog({
  onSuccess,
}: PengelolaAnggaranFormDialogProps) {
  const [open, setOpen] = useState(false)

  const handleCreate = async (payload: CreatePengelolaAnggaranPayload) => {
    await createPengelolaAnggaran(payload)
    setOpen(false)
    onSuccess()
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className='size-4' />
        Tambah Pengelola
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='max-h-[85vh] overflow-y-auto sm:max-w-md'>
          <DialogHeader>
            <div className='flex items-start gap-3'>
              <div className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
                <Landmark className='size-5' />
              </div>

              <div className='space-y-1 text-left'>
                <DialogTitle>Tambah Pengelola Anggaran</DialogTitle>
                <DialogDescription>
                  Isi kode dan nama pengelola anggaran baru.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <PengelolaAnggaranForm
            key={open ? 'open' : 'closed'}
            onCreate={handleCreate}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
