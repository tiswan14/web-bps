
'use client'

import type { ColumnDef } from '@tanstack/react-table'
import {
  Archive,
  Download,
  Eye,
  FileEdit,
  FileText,
  MapPin,
  MapPinOff,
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

import type { SuratTugasListItem } from '../services/surat-tugas.service'

type SuratTugasColumnsProps = {
  onDetail: (item: SuratTugasListItem) => void
  onDownload: (item: SuratTugasListItem) => void
  onArsip: (item: SuratTugasListItem) => void
  onEdit: (item: SuratTugasListItem) => void
  onDelete: (item: SuratTugasListItem) => void
  page: number
  limit: number
}

const STATUS_LABEL: Record<SuratTugasListItem['status'], string> = {
  DRAFT: 'Draft',
  DIARSIPKAN: 'Diarsipkan',
}

const STATUS_VARIANT: Record<
  SuratTugasListItem['status'],
  'secondary' | 'default'
> = {
  DRAFT: 'secondary',
  DIARSIPKAN: 'default',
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

export function getSuratTugasColumns({
  onDetail,
  onDownload,
  onArsip,
  onEdit,
  onDelete,
  page,
  limit,
}: SuratTugasColumnsProps): ColumnDef<DataTableFeatures, SuratTugasListItem>[] {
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
      accessorKey: 'nomorSurat',
      header: 'Nomor Surat',
      cell: ({ row }) => (
        <div className='min-w-48'>
          <p className='font-medium'>{row.original.nomorSurat}</p>
          <p className='mt-1 text-xs text-muted-foreground'>
            {formatDate(row.original.tanggalSurat)}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'tujuan',
      header: 'Tujuan Penugasan',
      cell: ({ row }) => (
        <div className='w-64 max-w-64 whitespace-normal'>
          <p className='line-clamp-3 font-medium leading-snug'>
            {row.original.tujuan}
          </p>
        </div>
      ),
    },
    {
      id: 'pelaksanaan',
      header: 'Pelaksanaan',
      cell: ({ row }) => (
        <span className='whitespace-nowrap'>
          {formatDate(row.original.tanggalPelaksanaan)}
        </span>
      ),
    },
    {
      accessorKey: 'lokasiPelaksanaan',
      header: 'Lokasi',
      cell: ({ row }) => {
        const lokasi = row.original.lokasiPelaksanaan

        return lokasi ? (
          <div className='flex max-w-48 items-start gap-1.5 whitespace-normal'>
            <MapPin className='mt-0.5 size-3.5 shrink-0 text-muted-foreground' />
            <span className='line-clamp-2 text-sm'>{lokasi}</span>
          </div>
        ) : (
          <Badge variant='outline' className='text-muted-foreground'>
            <MapPinOff className='mr-1 h-3.5 w-3.5' />
            Opsional
          </Badge>
        )
      },
    },
    {
      id: 'peserta',
      header: 'Peserta',
      cell: ({ row }) => (
        <span className='whitespace-nowrap font-medium'>
          {row.original._count.peserta} orang
        </span>
      ),
      meta: {
        cellClassName: 'text-center',
        headerClassName: 'text-center',
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status
        const Icon =
          status === 'DIARSIPKAN'
            ? Archive
            : status === 'DRAFT'
              ? FileEdit
              : null

        return (
          <Badge variant={STATUS_VARIANT[status]} className='gap-1.5'>
            {Icon && <Icon className='size-3.5' />}
            {STATUS_LABEL[status]}
          </Badge>
        )
      },
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => {
        const suratTugas = row.original

        return (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label='Buka menu surat tugas'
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
                onClick={() => onDetail(suratTugas)}
                className='cursor-pointer gap-2.5 rounded-lg px-3 py-2.5'
              >
                <Eye className='size-4 text-muted-foreground' />
                <span>Lihat Detail</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => onDownload(suratTugas)}
                className='cursor-pointer gap-2.5 rounded-lg px-3 py-2.5'
              >
                <Download className='size-4 text-muted-foreground' />
                <span>Unduh DOCX</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className='my-1' />

              <DropdownMenuItem
                onClick={() => onArsip(suratTugas)}
                className='cursor-pointer gap-2.5 rounded-lg px-3 py-2.5'
              >
                {suratTugas.status === 'DIARSIPKAN' ? (
                  <FileText className='size-4 text-muted-foreground' />
                ) : (
                  <Upload className='size-4 text-muted-foreground' />
                )}
                <span>
                  {suratTugas.status === 'DIARSIPKAN'
                    ? 'Detail Arsip'
                    : 'Unggah Arsip'}
                </span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className='my-1' />

              <DropdownMenuItem
                disabled={suratTugas.status !== 'DRAFT'}
                onClick={() => onEdit(suratTugas)}
                className='cursor-pointer gap-2.5 rounded-lg px-3 py-2.5'
              >
                <Pencil className='size-4 text-muted-foreground' />
                <span>Edit</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                disabled={suratTugas.status !== 'DRAFT'}
                onClick={() => onDelete(suratTugas)}
                className='cursor-pointer gap-2.5 rounded-lg px-3 py-2.5 text-destructive focus:text-destructive'
              >
                <Trash2 className='size-4' />
                <span>Hapus draft</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
