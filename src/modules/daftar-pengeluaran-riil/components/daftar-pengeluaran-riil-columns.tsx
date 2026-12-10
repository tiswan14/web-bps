'use client'

import type { ColumnDef } from '@tanstack/react-table'
import {
  Archive,
  ArrowRight,
  CalendarDays,
  Download,
  FileEdit,
  MapPin,
  MoreHorizontal,
  Pencil,
  Trash2,
  UserRound,
  Wallet,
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
import { formatRupiah, formatTanggal } from '@/lib/format'

import type { DaftarPengeluaranRiilListItem } from '../types/daftar-pengeluaran-riil.type'

type DaftarPengeluaranRiilColumnsProps = {
  page: number
  limit: number
  onEdit: (item: DaftarPengeluaranRiilListItem) => void
  onDownload: (item: DaftarPengeluaranRiilListItem) => void
  onArsip: (item: DaftarPengeluaranRiilListItem) => void
  onDelete: (item: DaftarPengeluaranRiilListItem) => void
}

export function getDaftarPengeluaranRiilColumns({
  page,
  limit,
  onEdit,
  onDownload,
  onArsip,
  onDelete,
}: DaftarPengeluaranRiilColumnsProps): ColumnDef<
  DataTableFeatures,
  DaftarPengeluaranRiilListItem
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
      accessorKey: 'namaPelaksana',
      header: 'Pelaksana Perjalanan Dinas',
      cell: ({ row }) => (
        <div className='flex min-w-56 items-start gap-3'>
          <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
            <UserRound className='size-4' />
          </div>

          <div className='min-w-0'>
            <p className='font-medium leading-5'>{row.original.namaPelaksana}</p>
            <p className='mt-0.5 text-xs text-muted-foreground'>
              {row.original.nipPelaksana || 'NIP tidak tersedia'}
            </p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'nomorSpd',
      header: 'Surat Perjalanan Dinas',
      cell: ({ row }) => (
        <div className='min-w-48'>
          <p className='font-medium leading-5'>{row.original.nomorSpd}</p>
          <p className='mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground'>
            <CalendarDays className='size-3.5 text-primary' />
            {formatTanggal(row.original.tanggalSpd)}
          </p>
        </div>
      ),
    },
    {
      id: 'rute',
      header: 'Rute Perjalanan',
      cell: ({ row }) => (
        <div className='flex min-w-52 items-center gap-2 text-sm'>
          <MapPin className='size-4 shrink-0 text-primary' />
          <span className='font-medium'>{row.original.asal}</span>
          <ArrowRight className='size-3.5 shrink-0 text-muted-foreground' />
          <span className='font-medium'>{row.original.tujuan}</span>
        </div>
      ),
    },
    {
      accessorKey: 'jumlah',
      header: 'Jumlah',
      cell: ({ row }) => (
        <div className='min-w-36'>
          <p className='flex items-center gap-1.5 whitespace-nowrap font-semibold tabular-nums text-primary'>
            <Wallet className='size-4' />
            {formatRupiah(row.original.jumlah)}
          </p>
          <p className='mt-0.5 text-xs text-muted-foreground'>
            Dokumen: {formatTanggal(row.original.tanggalDokumen)}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const isArchived = row.original.status === 'DIARSIPKAN'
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
        const isArchived = item.status === 'DIARSIPKAN'

        return (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label='Buka menu daftar pengeluaran riil'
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
                <Download className='size-4 text-primary' />
                <span>Unduh DOCX</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => onArsip(item)}
                className='cursor-pointer gap-2.5 rounded-lg px-3 py-2.5'
              >
                <Archive className='size-4 text-primary' />
                <span>{isArchived ? 'Detail Arsip' : 'Unggah Arsip'}</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className='my-1' />

              <DropdownMenuItem
                disabled={isArchived}
                onClick={() => onEdit(item)}
                className='cursor-pointer gap-2.5 rounded-lg px-3 py-2.5'
              >
                <Pencil className='size-4 text-primary' />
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
