'use client'

import type { ColumnDef } from '@tanstack/react-table'
import {
  Download,
  Eye,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { DataTableFeatures } from '@/components/shared/data-table/data-table.config'

import type { ArsipDokumenListItem } from '../services/arsip-dokumen.service'

type ArsipDokumenColumnsProps = {
  onDetail: (item: ArsipDokumenListItem) => void
  onEdit: (item: ArsipDokumenListItem) => void
  onView: (item: ArsipDokumenListItem) => void
  onDownload: (item: ArsipDokumenListItem) => void
  onDelete: (item: ArsipDokumenListItem) => void
  page: number
  limit: number
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '-'
  }

  return dateFormatter.format(date)
}

export function getArsipDokumenColumns({
  onDetail,
  onEdit,
  onDownload,
  onDelete,
  page,
  limit,
}: ArsipDokumenColumnsProps): ColumnDef<DataTableFeatures, ArsipDokumenListItem>[] {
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
      accessorKey: 'nomorDokumen',
      header: 'Nomor Dokumen',
      cell: ({ row }) => (
        <span className='min-w-40 font-medium'>
          {row.original.nomorDokumen || '-'}
        </span>
      ),
    },
    {
      accessorKey: 'judul',
      header: 'Judul Dokumen',
      cell: ({ row }) => (
        <div className='w-64 max-w-64 whitespace-normal'>
          <p className='line-clamp-2 font-medium leading-snug'>
            {row.original.judul}
          </p>
          <p className='mt-1 text-xs text-muted-foreground'>
            {formatDate(row.original.tanggalDokumen)}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'jenisDokumen.nama',
      header: 'Jenis Dokumen',
      cell: ({ row }) => (
        <div>
          <p className='font-medium'>{row.original.jenisDokumen.nama}</p>
          <p className='text-xs text-muted-foreground'>
            {row.original.jenisDokumen.kode}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'sumber',
      header: 'Sumber',
      cell: ({ row }) => (
        <Badge variant='secondary'>
          {row.original.sumber === 'MODUL_SIMARLIN'
            ? 'SIMARLIN'
            : 'Unggah Manual'}
        </Badge>
      ),
    },
    {
      accessorKey: 'metodeTandaTangan',
      header: 'Tanda Tangan',
      cell: ({ row }) => {
        const labels = {
          MANUAL: 'Manual',
          ELEKTRONIK: 'Elektronik',
          TIDAK_DICANTUMKAN: 'Tidak dicantumkan',
        }

        return (
          <span className='whitespace-nowrap text-sm'>
            {labels[row.original.metodeTandaTangan]}
          </span>
        )
      },
    },
    {
      accessorKey: 'tanggalArsip',
      header: 'Tanggal Arsip',
      cell: ({ row }) => (
        <span className='whitespace-nowrap'>
          {formatDate(row.original.tanggalArsip)}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => {
        const arsip = row.original

        return (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label='Buka menu arsip dokumen'
                />
              }
            >
              <MoreHorizontal className='h-4 w-4' />
            </DropdownMenuTrigger>

            <DropdownMenuContent align='end' className='w-52'>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Dokumen</DropdownMenuLabel>

                <DropdownMenuItem
                  className='cursor-pointer'
                  onClick={() => onDetail(arsip)}
                >
                  <Eye className='mr-2 h-4 w-4' />
                  Lihat Detail
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuLabel>Pengelolaan</DropdownMenuLabel>

                <DropdownMenuItem
                  className='cursor-pointer'
                  onClick={() => onEdit(arsip)}
                >
                  <Pencil className='mr-2 h-4 w-4' />
                  Edit Metadata
                </DropdownMenuItem>

                <DropdownMenuItem
                  className='cursor-pointer'
                  onClick={() => onDownload(arsip)}
                >
                  <Download className='mr-2 h-4 w-4' />
                  Unduh Dokumen
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className='cursor-pointer text-destructive focus:text-destructive'
                onClick={() => onDelete(arsip)}
              >
                <Trash2 className='mr-2 h-4 w-4' />
                Hapus Arsip
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
