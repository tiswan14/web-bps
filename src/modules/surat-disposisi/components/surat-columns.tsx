'use client'
import type { ColumnDef } from '@tanstack/react-table'
import { Archive, CalendarDays, Download, Eye, Forward, MoreHorizontal, Pencil, Trash2, Upload } from 'lucide-react'
import { cn } from 'cn'
import type { DataTableFeatures } from '@/components/shared/data-table/data-table.config'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { getSuratArsipUrl } from '../services/surat-disposisi.service'
import type { JenisSurat, SuratListItem } from '../types/surat-disposisi.type'
import { ARSIP_MIME_LABEL, formatTanggalIso, SIFAT_SURAT_LABEL } from '../utils/surat-disposisi.util'

type SuratColumnsProps = {
  jenis: JenisSurat
  page: number
  limit: number
  onDetail: (item: SuratListItem) => void
  onArsip: (item: SuratListItem) => void
  onDisposisi: (item: SuratListItem) => void
  onEdit: (item: SuratListItem) => void
  onDelete: (item: SuratListItem) => void
}

export function getSuratColumns({ jenis, page, limit, onDetail, onArsip, onDisposisi, onEdit, onDelete }: SuratColumnsProps): ColumnDef<DataTableFeatures, SuratListItem>[] {
  return [
    { id: 'no', header: 'No.', cell: ({ row }) => (page - 1) * limit + row.index + 1, meta: { headerClassName: 'w-14 min-w-14 text-center', cellClassName: 'text-center tabular-nums text-muted-foreground' } },
    {
      accessorKey: 'nomor', header: 'Nomor & Tanggal',
      meta: { headerClassName: 'min-w-[190px]' },
      cell: ({ row }) => (
        <div className='space-y-1'>
          <button type='button' onClick={() => onDetail(row.original)} className='cursor-pointer text-left font-medium text-foreground hover:text-primary hover:underline'>{row.original.nomor}</button>
          <div className='flex items-center gap-1.5 text-xs text-muted-foreground'><CalendarDays className='size-3.5 shrink-0' /><span>{formatTanggalIso(row.original.tanggal)}</span></div>
        </div>
      ),
    },
    { accessorKey: 'asalTujuan', header: jenis === 'MASUK' ? 'Asal Surat' : 'Tujuan Surat', meta: { headerClassName: 'min-w-[170px]' }, cell: ({ row }) => <span className='line-clamp-2 text-sm text-foreground' title={row.original.asalTujuan}>{row.original.asalTujuan}</span> },
    { accessorKey: 'perihal', header: 'Perihal', meta: { headerClassName: 'min-w-[220px]' }, cell: ({ row }) => <span className='line-clamp-2 text-sm text-muted-foreground' title={row.original.perihal}>{row.original.perihal}</span> },
    {
      accessorKey: 'sifat', header: 'Sifat',
      meta: { headerClassName: 'w-28 text-center', cellClassName: 'text-center' },
      cell: ({ row }) => {
        const penting = row.original.sifat === 'PENTING'
        return <Badge variant='outline' className={cn('font-medium', penting ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'border-border bg-muted/60 text-muted-foreground')}>{SIFAT_SURAT_LABEL[row.original.sifat]}</Badge>
      },
    },
    {
      id: 'pengantaranStatus', header: 'Info',
      meta: { headerClassName: 'min-w-[130px]' },
      cell: ({ row }) => (
        <div className='space-y-0.5 text-xs'>
          <div className='text-foreground'>{row.original.pengantaran || '-'}</div>
          {row.original.status && <div className='text-muted-foreground'>{row.original.status}</div>}
        </div>
      ),
    },
    {
      id: 'arsip', header: 'Arsip',
      meta: { headerClassName: 'w-32 text-center', cellClassName: 'text-center' },
      cell: ({ row }) => {
        const arsip = row.original.fileArsip
        if (arsip) {
          return <button type='button' onClick={() => onArsip(row.original)} className='inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-500/25 dark:text-emerald-300'><Archive className='size-3' /><span>{ARSIP_MIME_LABEL[arsip.mimeType] ?? 'File'}</span></button>
        }
        return <button type='button' onClick={() => onArsip(row.original)} className='inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-muted-foreground/40 px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary'><Upload className='size-3' /><span>Unggah</span></button>
      },
    },
    {
      id: 'disposisi', header: 'Disposisi',
      meta: { headerClassName: 'w-28 text-center', cellClassName: 'text-center' },
      cell: ({ row }) => (
        <button type='button' onClick={() => onDetail(row.original)} className='inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary'>
          <Forward className='size-3' /><span className='tabular-nums'>{row.original.jumlahDisposisi}</span>
        </button>
      ),
    },
    {
      id: 'actions', header: 'Aksi',
      meta: { headerClassName: 'w-16 text-center', cellClassName: 'text-center' },
      cell: ({ row }) => {
        const item = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant='ghost' size='icon-sm' aria-label='Buka menu surat' className='cursor-pointer rounded-lg' />}><MoreHorizontal className='size-4' /></DropdownMenuTrigger>
            <DropdownMenuContent align='end' sideOffset={6} className='w-52 rounded-xl p-1.5 shadow-lg'>
              <DropdownMenuItem onClick={() => onDetail(item)} className='cursor-pointer gap-2.5 rounded-lg px-3 py-2'><Eye className='size-4 text-primary' /><span>Detail Surat</span></DropdownMenuItem>
              <DropdownMenuItem onClick={() => onArsip(item)} className='cursor-pointer gap-2.5 rounded-lg px-3 py-2'><Archive className='size-4 text-primary' /><span>{item.fileArsip ? 'Kelola / Preview Arsip' : 'Unggah Arsip'}</span></DropdownMenuItem>
              {item.fileArsip && <DropdownMenuItem render={<a href={getSuratArsipUrl(item.id, true)} download={item.fileArsip.namaFile} />} className='cursor-pointer gap-2.5 rounded-lg px-3 py-2'><Download className='size-4 text-primary' /><span>Unduh Arsip</span></DropdownMenuItem>}
              <DropdownMenuItem onClick={() => onDisposisi(item)} className='cursor-pointer gap-2.5 rounded-lg px-3 py-2'><Forward className='size-4 text-primary' /><span>Tambah Disposisi</span></DropdownMenuItem>
              <DropdownMenuSeparator className='my-1' />
              <DropdownMenuItem onClick={() => onEdit(item)} className='cursor-pointer gap-2.5 rounded-lg px-3 py-2'><Pencil className='size-4 text-primary' /><span>Edit</span></DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(item)} className='cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-destructive focus:text-destructive'><Trash2 className='size-4' /><span>Hapus</span></DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
