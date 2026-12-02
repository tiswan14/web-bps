'use client'

import type { ColumnDef } from '@tanstack/react-table'
import {
  CalendarDays,
  Download,
  MapPin,
  Pencil,
  Trash2,
  UserRound,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { DataTableFeatures } from '@/components/shared/data-table/data-table.config'

import type { SuratPernyataanListItem } from '../types/surat-pernyataan.type'

type SuratPernyataanColumnsProps = {
  page: number
  limit: number
  onEdit: (item: SuratPernyataanListItem) => void
  onDownload: (item: SuratPernyataanListItem) => void
  onDelete: (item: SuratPernyataanListItem) => void
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatDate(value: string | Date | null) {
  if (!value) return '-'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '-'

  return dateFormatter.format(date)
}

export function getSuratPernyataanColumns({
  page,
  limit,
  onEdit,
  onDownload,
  onDelete,
}: SuratPernyataanColumnsProps): ColumnDef<
  DataTableFeatures,
  SuratPernyataanListItem
>[] {
  return [
    {
      id: 'no',
      header: 'No.',
      cell: ({ row }) => (page - 1) * limit + row.index + 1,
      meta: {
        headerClassName: 'w-14 text-center',
        cellClassName: 'text-center tabular-nums',
      },
    },
    {
      accessorKey: 'nama',
      header: 'Pelaksana Perjalanan Dinas',
      cell: ({ row }) => (
        <div className='flex min-w-52 items-start gap-3'>
          <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
            <UserRound className='size-4' />
          </div>

          <div className='min-w-0'>
            <p className='font-medium leading-5'>
              {row.original.nama}
            </p>
            <p className='mt-1 font-mono text-xs text-muted-foreground'>
              {row.original.nip || 'NIP tidak tersedia'}
            </p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'nomorSurat',
      header: 'Nomor Surat Pernyataan',
      cell: ({ row }) => (
        <div className='min-w-48'>
          <p className='font-medium leading-5'>
            {row.original.nomorSurat}
          </p>
          <p className='mt-1 text-xs text-muted-foreground'>
            Tanggal surat: {formatDate(row.original.tanggalSurat)}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'tanggalPelaksanaan',
      header: 'Tanggal Pelaksanaan',
      cell: ({ row }) => (
        <span className='flex items-center gap-1.5 whitespace-nowrap text-sm'>
          <CalendarDays className='size-3.5 text-muted-foreground' />
          {formatDate(row.original.tanggalPelaksanaan)}
        </span>
      ),
    },
    {
      accessorKey: 'jenisPerjalanan',
      header: 'Jenis Perjalanan',
      cell: ({ row }) => (
        <Badge
          variant='outline'
          className='gap-1.5 whitespace-nowrap font-medium'
        >
          <MapPin className='size-3' />
          {row.original.jenisPerjalanan === 'DALAM_KOTA'
            ? 'Dalam Kota'
            : 'Luar Kota'}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => {
        const item = row.original

        return (
          <div className='flex items-center justify-end gap-1'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='h-8 cursor-pointer gap-1.5'
              onClick={() => onEdit(item)}
            >
              <Pencil className='size-3.5' />
              Edit
            </Button>

            <Button
              type='button'
              variant='outline'
              size='sm'
              className='h-8 cursor-pointer gap-1.5'
              onClick={() => onDownload(item)}
            >
              <Download className='size-3.5' />
              Unduh
            </Button>

            <Button
              type='button'
              variant='destructive'
              size='sm'
              className='h-8 cursor-pointer gap-1.5'
              onClick={() => onDelete(item)}
            >
              <Trash2 className='size-3.5' />
              Hapus
            </Button>
          </div>
        )
      },
      meta: {
        headerClassName: 'text-right',
        cellClassName: 'text-right',
      },
    },
  ]
}
