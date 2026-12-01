'use client'

import { useState } from 'react'
import { Building2, Hash, Loader2, Save, X } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import type { CreatePengelolaAnggaranPayload } from '../services/pengelola-anggaran-mutation.service'

const KODE_MAX_LENGTH = 50
const NAMA_MAX_LENGTH = 200

type PengelolaAnggaranFormProps = {
  onCreate: (payload: CreatePengelolaAnggaranPayload) => Promise<void>
  onCancel: () => void
}

export function PengelolaAnggaranForm({
  onCreate,
  onCancel,
}: PengelolaAnggaranFormProps) {
  const [kode, setKode] = useState('')
  const [nama, setNama] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setIsSubmitting(true)

    try {
      await onCreate({ kode: kode.trim(), nama: nama.trim() })
      toast.success('Pengelola anggaran berhasil ditambahkan')
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Gagal menambahkan pengelola anggaran',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-5'>
      <div className='space-y-2'>
        <div className='flex items-center justify-between'>
          <Label htmlFor='kode' className='flex items-center gap-1.5'>
            <Hash className='size-3.5 text-muted-foreground' />
            Kode
          </Label>
          <span className='text-xs text-muted-foreground'>
            {kode.length}/{KODE_MAX_LENGTH}
          </span>
        </div>

        <div className='relative'>
          <Hash className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
          <Input
            id='kode'
            value={kode}
            onChange={(event) => setKode(event.target.value)}
            placeholder='Contoh: PA-001'
            maxLength={KODE_MAX_LENGTH}
            disabled={isSubmitting}
            className='pl-9'
            required
          />
        </div>
      </div>

      <div className='space-y-2'>
        <div className='flex items-center justify-between'>
          <Label htmlFor='nama' className='flex items-center gap-1.5'>
            <Building2 className='size-3.5 text-muted-foreground' />
            Nama
          </Label>
          <span className='text-xs text-muted-foreground'>
            {nama.length}/{NAMA_MAX_LENGTH}
          </span>
        </div>

        <div className='relative'>
          <Building2 className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
          <Input
            id='nama'
            value={nama}
            onChange={(event) => setNama(event.target.value)}
            placeholder='Contoh: Pengelola Anggaran Subbagian Umum'
            maxLength={NAMA_MAX_LENGTH}
            disabled={isSubmitting}
            className='pl-9'
            required
          />
        </div>
      </div>

      <div className='flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end'>
        <Button
          type='button'
          variant='outline'
          onClick={onCancel}
          disabled={isSubmitting}
        >
          <X className='size-4' />
          Batal
        </Button>

        <Button type='submit' disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className='size-4 animate-spin' />
          ) : (
            <Save className='size-4' />
          )}
          {isSubmitting ? 'Menyimpan...' : 'Simpan'}
        </Button>
      </div>
    </form>
  )
}
