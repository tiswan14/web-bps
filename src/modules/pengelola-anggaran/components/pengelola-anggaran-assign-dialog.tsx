'use client'

import { useEffect, useState } from 'react'
import { Loader2, UserMinus, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import {
  assignPegawai,
  getPegawaiTersedia,
  unassignPegawai,
} from '@/lib/api/penugasan-anggaran'
import type {
  PegawaiRingkas,
  PengelolaAnggaran,
} from '@/modules/pengelola-anggaran/types/pengelola-anggaran.type'

type Props = {
  pengelola: PengelolaAnggaran | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

type AssignContentProps = {
  pengelola: PengelolaAnggaran
  onSuccess: () => void
}

function getInitials(nama: string) {
  return nama
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

function AssignContent({ pengelola, onSuccess }: AssignContentProps) {
  const [available, setAvailable] = useState<PegawaiRingkas[]>([])
  const [assigned, setAssigned] = useState<PegawaiRingkas[]>(pengelola.pegawai)
  const [pegawaiId, setPegawaiId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false

    getPegawaiTersedia().then((res) => {
      if (cancelled) return

      if (res.success && res.data) {
        setAvailable(res.data)
      } else {
        toast.error(res.message)
      }

      setIsLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  const handleAssign = async () => {
    if (!pegawaiId) return

    setIsSubmitting(true)
    const res = await assignPegawai(pengelola.id, pegawaiId)
    setIsSubmitting(false)

    if (!res.success) {
      toast.error(res.message)
      return
    }

    const moved = available.find((p) => p.id === pegawaiId)

    if (moved) {
      setAssigned((previous) => [...previous, moved])
      setAvailable((previous) => previous.filter((p) => p.id !== pegawaiId))
    }

    setPegawaiId('')
    toast.success(res.message)
    onSuccess()
  }

  const handleUnassign = async (target: PegawaiRingkas) => {
    setIsSubmitting(true)
    const res = await unassignPegawai(pengelola.id, target.id)
    setIsSubmitting(false)

    if (!res.success) {
      toast.error(res.message)
      return
    }

    setAssigned((previous) => previous.filter((p) => p.id !== target.id))
    setAvailable((previous) => [...previous, target])
    toast.success(res.message)
    onSuccess()
  }

  return (
    <div className='space-y-5'>
      <div className='space-y-2'>
        <p className='text-sm font-medium'>Tambah pegawai</p>

        <div className='flex flex-col gap-2 sm:flex-row'>
          <div className='relative flex-1'>
            <UserPlus className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />

            <select
              value={pegawaiId}
              onChange={(event) => setPegawaiId(event.target.value)}
              disabled={isLoading || isSubmitting}
              className='h-9 w-full rounded-md border bg-transparent pl-9 pr-3 text-sm disabled:cursor-not-allowed disabled:opacity-50'
            >
              <option value=''>
                {isLoading ? 'Memuat pegawai...' : 'Pilih pegawai'}
              </option>
              {available.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama}
                  {p.nipBaru ? ` (${p.nipBaru})` : ''}
                </option>
              ))}
            </select>
          </div>

          <Button
            onClick={handleAssign}
            disabled={!pegawaiId || isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className='size-4 animate-spin' />
            ) : (
              <UserPlus className='size-4' />
            )}
            Tugaskan
          </Button>
        </div>
      </div>

      <div className='space-y-2'>
        <div className='flex items-center justify-between'>
          <p className='text-sm font-medium'>Pegawai ditugaskan</p>
          <span className='rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary'>
            {assigned.length} pegawai
          </span>
        </div>

        {isLoading ? (
          <div className='flex flex-col items-center justify-center gap-3 rounded-xl border py-10 text-muted-foreground'>
            <Loader2 className='size-8 animate-spin text-primary' />
            <p className='text-sm'>Memuat data pegawai...</p>
          </div>
        ) : assigned.length === 0 ? (
          <div className='flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-10 text-muted-foreground'>
            <div className='flex size-12 items-center justify-center rounded-full bg-muted'>
              <Users className='size-6' />
            </div>
            <div className='space-y-1 text-center'>
              <p className='text-sm font-medium text-foreground'>
                Belum ada pegawai
              </p>
              <p className='text-xs'>
                Pilih pegawai di atas lalu klik Tugaskan.
              </p>
            </div>
          </div>
        ) : (
          <ul className='max-h-64 space-y-2 overflow-y-auto pr-1'>
            {assigned.map((p) => (
              <li
                key={p.id}
                className='flex items-center justify-between gap-3 rounded-xl border bg-card p-3 shadow-sm'
              >
                <div className='flex min-w-0 items-center gap-3'>
                  <div className='flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary'>
                    {getInitials(p.nama)}
                  </div>

                  <div className='min-w-0 text-sm'>
                    <p className='truncate font-medium'>{p.nama}</p>
                    <p className='truncate text-xs text-muted-foreground'>
                      {p.jabatan ?? '-'}
                    </p>
                  </div>
                </div>

                <Button
                  size='sm'
                  variant='ghost'
                  className='shrink-0 text-destructive hover:text-destructive'
                  disabled={isSubmitting}
                  onClick={() => handleUnassign(p)}
                >
                  <UserMinus className='size-4' />
                  Batalkan
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export function PengelolaAnggaranAssignDialog({
  pengelola,
  open,
  onOpenChange,
  onSuccess,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[85vh] overflow-y-auto sm:max-w-lg'>
        <DialogHeader>
          <div className='flex items-start gap-3'>
            <div className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
              <Users className='size-5' />
            </div>

            <div className='space-y-1 text-left'>
              <DialogTitle>Penugasan Pegawai</DialogTitle>
              <DialogDescription>
                {pengelola ? `${pengelola.kode} - ${pengelola.nama}` : ''}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {pengelola && (
          <AssignContent
            key={pengelola.id}
            pengelola={pengelola}
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}