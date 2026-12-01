'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { getPengelolaAnggaran } from '@/lib/api/penugasan-anggaran'
import type { PengelolaAnggaran } from '@/modules/pengelola-anggaran/types/pengelola-anggaran.type'
import { Building2, Hash, Loader2, SearchX, UserPlus, Users } from 'lucide-react'

type Props = {
  search: string
  onManage: (pengelola: PengelolaAnggaran) => void
}

export function PengelolaAnggaranTable({ search, onManage }: Props) {
  const [items, setItems] = useState<PengelolaAnggaran[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const timer = setTimeout(async () => {
      setIsLoading(true)
      const res = await getPengelolaAnggaran(search)

      if (cancelled) return

      if (res.success && res.data) {
        setItems(res.data)
      } else {
        toast.error(res.message)
      }

      setIsLoading(false)
    }, 300)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [search])

  return (
    <div className='overflow-hidden rounded-xl border bg-card shadow-sm'>
      <Table>
        <TableHeader>
          <TableRow className='bg-muted/50 hover:bg-muted/50'>
            <TableHead className='w-40'>
              <span className='flex items-center gap-1.5'>
                <Hash className='size-3.5 text-muted-foreground' />
                Kode
              </span>
            </TableHead>
            <TableHead>
              <span className='flex items-center gap-1.5'>
                <Building2 className='size-3.5 text-muted-foreground' />
                Nama
              </span>
            </TableHead>
            <TableHead>
              <span className='flex items-center gap-1.5'>
                <Users className='size-3.5 text-muted-foreground' />
                Pegawai Ditugaskan
              </span>
            </TableHead>
            <TableHead className='w-32 text-right'>Aksi</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading ? (
            <TableRow className='hover:bg-transparent'>
              <TableCell colSpan={4} className='h-48'>
                <div className='flex flex-col items-center justify-center gap-3 text-muted-foreground'>
                  <Loader2 className='size-8 animate-spin text-primary' />
                  <p className='text-sm'>Memuat data pengelola anggaran...</p>
                </div>
              </TableCell>
            </TableRow>
          ) : items.length === 0 ? (
            <TableRow className='hover:bg-transparent'>
              <TableCell colSpan={4} className='h-48'>
                <div className='flex flex-col items-center justify-center gap-3 text-muted-foreground'>
                  <div className='flex size-12 items-center justify-center rounded-full bg-muted'>
                    <SearchX className='size-6' />
                  </div>
                  <div className='space-y-1 text-center'>
                    <p className='text-sm font-medium text-foreground'>
                      Data tidak ditemukan
                    </p>
                    <p className='text-xs'>
                      Coba kata kunci lain atau tambahkan pengelola baru.
                    </p>
                  </div>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => (
              <TableRow key={item.id} className='group'>
                <TableCell>
                  <span className='inline-flex items-center rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary'>
                    {item.kode}
                  </span>
                </TableCell>

                <TableCell className='font-medium'>{item.nama}</TableCell>

                <TableCell>
                  {item.pegawai.length === 0 ? (
                    <span className='text-sm text-muted-foreground'>
                      Belum ada pegawai
                    </span>
                  ) : (
                    <div className='flex flex-wrap items-center gap-1.5'>
                      {item.pegawai.slice(0, 2).map((p) => (
                        <span
                          key={p.id}
                          className='inline-flex items-center rounded-full border bg-muted/50 px-2.5 py-0.5 text-xs'
                        >
                          {p.nama}
                        </span>
                      ))}

                      {item.pegawai.length > 2 && (
                        <span className='inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary'>
                          +{item.pegawai.length - 2} lainnya
                        </span>
                      )}
                    </div>
                  )}
                </TableCell>

                <TableCell className='text-right'>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => onManage(item)}
                  >
                    <UserPlus className='size-4' />
                    Kelola
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
