'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { MitraForm } from '@/modules/mitra/components/mitra-form'
import type { Mitra } from '@/modules/mitra/services/mitra.service'

interface MitraDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData?: Mitra | null
  onSuccess: () => void
}

export function MitraDialog({
  open,
  onOpenChange,
  initialData,
  onSuccess,
}: MitraDialogProps) {
  const isEdit = Boolean(initialData)

  const handleSuccess = () => {
    onOpenChange(false)
    onSuccess()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Edit Data Mitra' : 'Tambah Mitra'}
          </DialogTitle>

          <DialogDescription>
            {isEdit
              ? 'Perbarui informasi mitra pada formulir berikut.'
              : 'Lengkapi informasi untuk menambahkan mitra baru.'}
          </DialogDescription>
        </DialogHeader>

        <MitraForm
          initialData={initialData}
          onSuccess={handleSuccess}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
