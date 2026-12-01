
'use client'

import type { ColumnDef } from '@tanstack/react-table'
import {
  Download,
  Eye,
  FileText,
  MapPin,
  MoreHorizontal,
  Pencil,
  Printer,
  Trash2,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { DataTableFeatures } from '@/components/shared/data-table/data-table.config'

import type { SuratTugasListItem } from '../services/surat-tugas.service'

type SuratTugasColumnsProps = {
  onDetail: (item: SuratTugasListItem) => void
  onDownload: (item: SuratTugasListItem) => void
  onGoogleDocs: (item: SuratTugasListItem) => void
  onPrint: (item: SuratTugasListItem) => void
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
  onGoogleDocs,
  onPrint,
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
          <p className='mt-1 flex items-center gap-1 text-xs text-muted-foreground'>
            <MapPin className='size-3 shrink-0' />
            <span>{row.original.lokasiPelaksanaan}</span>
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

        return (
          <Badge variant={STATUS_VARIANT[status]}>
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
                />
              }
            >
              <MoreHorizontal className='h-4 w-4' />
            </DropdownMenuTrigger>

            <DropdownMenuContent align='end' className='w-64'>
              <DropdownMenuItem onClick={() => onDetail(suratTugas)}>
                <Eye className='mr-2 h-4 w-4' />
                Lihat Detail
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => onDownload(suratTugas)}>
                <Download className='mr-2 h-4 w-4' />
                Download DOCX
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => onGoogleDocs(suratTugas)}>
                <FileText className='mr-2 h-4 w-4' />
                Lihat Google Docs
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => onPrint(suratTugas)}>
                <Printer className='mr-2 h-4 w-4' />
                Cetak PDF
              </DropdownMenuItem>

              <DropdownMenuItem
                disabled={suratTugas.status !== 'DRAFT'}
                onClick={() => onEdit(suratTugas)}
              >
                <Pencil className='mr-2 h-4 w-4' />
                Edit
              </DropdownMenuItem>

              <DropdownMenuItem
                disabled={suratTugas.status !== 'DRAFT'}
                onClick={() => onDelete(suratTugas)}
                className='text-destructive focus:text-destructive'
              >
                <Trash2 className='mr-2 h-4 w-4' />
                Hapus draft
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
