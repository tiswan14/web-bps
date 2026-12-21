'use client'
import type { ColumnDef } from '@tanstack/react-table'
import { Archive, CalendarDays, MoreHorizontal, Pencil, Trash2, UserRound } from 'lucide-react'
import { cn } from 'cn'
import type { DataTableFeatures } from '@/components/shared/data-table/data-table.config'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { DisposisiListItem } from '../types/surat-disposisi.type'
import { formatTanggalIso } from '../utils/surat-disposisi.util'

type DisposisiColumnsProps = {
  page: number
  limit: number
  onOpenSurat: (suratId: string) => void
  onEdit: (item: DisposisiListItem) => void
  onDelete: (item: DisposisiListItem) => void
}

export function getDisposisiColumns({ page, limit, onOpenSurat, onEdit, onDelete }: DisposisiColumnsProps): ColumnDef<DataTableFeatures, DisposisiListItem>[] {
  return [
    { id: 'no', header: 'No.', cell: ({ row }) => (page - 1) * limit + row.index + 1, meta: { headerClassName: 'w-14 min-w-14 text-center', cellClassName: 'text-center tabular-nums text-muted-foreground' } },
    { accessorKey: 'tanggal', header: 'Tanggal', meta: { headerClassName: 'w-36' }, cell: ({ row }) => <div className='flex items-center gap-1.5 text-sm'><CalendarDays className='size-3.5 shrink-0 text-primary' /><span>{formatTanggalIso(row.original.tanggal)}</span></div> },
    {
      id: 'surat', header: 'Surat Terkait',
      meta: { headerClassName: 'min-w-[230px]' },
      cell: ({ row }) => {
        const s = row.original.surat
        const isMasuk = s.jenis === 'MASUK'
        return (
          <div className='space-y-1'>
            <div className='flex flex-wrap items-center gap-1.5'>
              <Badge variant='outline' className={cn('px-1.5 py-0 text-[10px]', isMasuk ? 'border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300' : 'border-violet-500/40 bg-violet-500/15 text-violet-700 dark:text-violet-300')}>{isMasuk ? 'Masuk' : 'Keluar'}</Badge>
              <button type='button' onClick={() => onOpenSurat(s.id)} className='cursor-pointer text-left text-sm font-medium text-foreground hover:text-primary hover:underline'>{s.nomor}</button>
            </div>
            <p className='line-clamp-1 text-xs text-muted-foreground' title={s.perihal}>{s.perihal}</p>
          </div>
        )
      },
    },
    {
      id: 'kepada', header: 'Diteruskan Kepada',
      meta: { headerClassName: 'min-w-[180px]' },
      cell: ({ row }) => (
        <div className='space-y-0.5'>
          <div className='flex items-center gap-1.5 text-sm font-medium text-foreground'><UserRound className='size-3.5 shrink-0 text-primary' /><span>{row.original.kepada.nama}</span></div>
          {row.original.kepada.jabatan && <p className='line-clamp-1 pl-5 text-xs text-muted-foreground'>{row.original.kepada.jabatan}</p>}
        </div>
      ),
    },
    {
      accessorKey: 'instruksi', header: 'Instruksi',
      meta: { headerClassName: 'min-w-[230px]' },
      cell: ({ row }) => (
        <div className='space-y-0.5'>
          <p className='line-clamp-2 text-sm text-foreground' title={row.original.instruksi}>{row.original.instruksi}</p>
          <p className='text-[11px] text-muted-foreground'>Dicatat oleh {row.original.pencatat.nama}</p>
        </div>
      ),
    },
    {
      id: 'actions', header: 'Aksi',
      meta: { headerClassName: 'w-16 text-center', cellClassName: 'text-center' },
      cell: ({ row }) => {
        const item = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant='ghost' size='icon-sm' aria-label='Buka menu disposisi' className='cursor-pointer rounded-lg' />}><MoreHorizontal className='size-4' /></DropdownMenuTrigger>
            <DropdownMenuContent align='end' sideOffset={6} className='w-48 rounded-xl p-1.5 shadow-lg'>
              <DropdownMenuItem onClick={() => onOpenSurat(item.suratId)} className='cursor-pointer gap-2.5 rounded-lg px-3 py-2'><Archive className='size-4 text-primary' /><span>Lihat Surat</span></DropdownMenuItem>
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
