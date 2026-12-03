'use client'

import type { ColumnDef } from '@tanstack/react-table'
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FileUp,
  MapPin,
  MoreHorizontal,
  Pencil,
  Trash2,
  UserRound,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { DataTableFeatures } from '@/components/shared/data-table/data-table.config'
import type { SuratPernyataanListItem } from '../types/surat-pernyataan.type'

type SuratPernyataanColumnsProps = {
  page: number
  limit: number
  onEdit: (item: SuratPernyataanListItem) => void
  onArsip: (item: SuratPernyataanListItem) => void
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
  onArsip,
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
      id: 'statusArsip',
      header: 'Status Arsip',
      cell: ({ row }) => {
        const item = row.original
        const isArchived = Boolean(item.arsip)

        return isArchived ? (
          <Badge
            variant='default'
            className='gap-1 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20 shadow-none'
          >
            <CheckCircle2 className='size-3' />
            Diarsipkan
          </Badge>
        ) : (
          <Badge
            variant='secondary'
            className='gap-1 text-muted-foreground bg-muted'
          >
            <Clock className='size-3' />
            Draft
          </Badge>
        )
      },
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => {
        const item = row.original

        return (
          <div className='flex items-center justify-end'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type='button'
                  className='inline-flex size-8 items-center justify-center rounded-md border border-input bg-background text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer'
                  aria-label='Buka menu aksi'
                >
                  <MoreHorizontal className='size-4' />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align='end' className='w-48'>
                <DropdownMenuItem
                  onClick={() => onEdit(item)}
                  className='cursor-pointer gap-2'
                >
                  <Pencil className='size-4 text-muted-foreground' />
                  Edit Surat
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => onArsip(item)}
                  className='cursor-pointer gap-2'
                >
                  <FileUp className='size-4 text-muted-foreground' />
                  Arsip Dokumen
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => onDownload(item)}
                  className='cursor-pointer gap-2'
                >
                  <Download className='size-4 text-muted-foreground' />
                  Unduh Dokumen
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={() => onDelete(item)}
                  className='cursor-pointer gap-2 text-destructive focus:text-destructive'
                >
                  <Trash2 className='size-4' />
                  Hapus Surat
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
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
