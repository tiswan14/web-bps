'use client'

import type { ColumnDef } from '@tanstack/react-table'
import {
  Archive,
  Download,
  FileEdit,
  FileText,
  MapPin,
  MapPinned,
  MoreHorizontal,
  Pencil,
  Trash2,
  Upload,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
        headerClassName: 'w-14 min-w-14 text-center',
        cellClassName: 'text-center tabular-nums',
      },
    },
    {
      accessorKey: 'nama',
      header: 'Pelaksana Perjalanan Dinas',
      cell: ({ row }) => (
        <div className='min-w-52'>
          <p className='font-medium'>{row.original.nama}</p>
          <p className='mt-1 text-xs text-muted-foreground'>
            {row.original.nip || 'NIP tidak tersedia'}
          </p>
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
      header: 'Pelaksanaan',
      cell: ({ row }) => (
        <div className='min-w-52 max-w-xs'>
          <p className='whitespace-nowrap font-medium'>
            {formatDate(row.original.tanggalPelaksanaan)}
          </p>
          <p className='mt-1 line-clamp-2 text-xs text-muted-foreground'>
            Keterangan: {row.original.keterangan || '-'}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'jenisPerjalanan',
      header: 'Jenis Perjalanan',
      cell: ({ row }) => {
        const isDalamKota = row.original.jenisPerjalanan === 'DALAM_KOTA'

        const Icon = isDalamKota ? MapPin : MapPinned

        return (
          <Badge
            variant='outline'
            className={
              isDalamKota
                ? 'gap-1.5 whitespace-nowrap border-blue-200 bg-blue-50 font-medium text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300'
                : 'gap-1.5 whitespace-nowrap border-violet-200 bg-violet-50 font-medium text-violet-700 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300'
            }
          >
            <Icon className='size-3.5' />
            {isDalamKota ? 'Dalam Kota' : 'Luar Kota'}
          </Badge>
        )
      },
    },
    {
      id: 'statusArsip',
      header: 'Status Arsip',
      cell: ({ row }) => {
        const isArchived = Boolean(row.original.fileArsip)
        const Icon = isArchived ? Archive : FileEdit

        return (
          <Badge
            variant={isArchived ? 'default' : 'secondary'}
            className='gap-1.5 whitespace-nowrap'
          >
            <Icon className='size-3.5' />
            {isArchived ? 'Diarsipkan' : 'Draft'}
          </Badge>
        )
      },
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => {
        const item = row.original
        const isArchived = Boolean(item.fileArsip)

        return (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label='Buka menu surat pernyataan'
                  className='cursor-pointer rounded-lg'
                />
              }
            >
              <MoreHorizontal className='size-4' />
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align='end'
              sideOffset={6}
              className='w-52 rounded-xl p-1.5 shadow-lg'
            >
              <DropdownMenuItem
                onClick={() => onDownload(item)}
                className='cursor-pointer gap-2.5 rounded-lg px-3 py-2.5'
              >
                <Download className='size-4 text-muted-foreground' />
                <span>Unduh DOCX</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className='my-1' />

              <DropdownMenuItem
                onClick={() => onArsip(item)}
                className='cursor-pointer gap-2.5 rounded-lg px-3 py-2.5'
              >
                {isArchived ? (
                  <FileText className='size-4 text-muted-foreground' />
                ) : (
                  <Upload className='size-4 text-muted-foreground' />
                )}
                <span>{isArchived ? 'Detail Arsip' : 'Unggah Arsip'}</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className='my-1' />

              <DropdownMenuItem
                disabled={isArchived}
                onClick={() => onEdit(item)}
                className='cursor-pointer gap-2.5 rounded-lg px-3 py-2.5'
              >
                <Pencil className='size-4 text-muted-foreground' />
                <span>Edit</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                disabled={isArchived}
                onClick={() => onDelete(item)}
                className='cursor-pointer gap-2.5 rounded-lg px-3 py-2.5 text-destructive focus:text-destructive'
              >
                <Trash2 className='size-4' />
                <span>Hapus</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
