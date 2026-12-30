'use client'

import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

type Props = {
  onDetail: () => void
  onEdit: () => void
  onDelete: () => void
}

const itemClass = 'cursor-pointer gap-3 px-3 py-2 text-sm'

export function SuratKeteranganRowActions({ onDetail, onEdit, onDelete }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" className="cursor-pointer" aria-label="Aksi" />}
      >
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="flex min-w-48 flex-col gap-0.5 p-1.5">
        <DropdownMenuItem className={itemClass} onClick={onDetail}>
          <Eye className="size-4" /> Lihat detail
        </DropdownMenuItem>
        <DropdownMenuItem className={itemClass} onClick={onEdit}>
          <Pencil className="size-4" /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem className={`${itemClass} text-red-600`} onClick={onDelete}>
          <Trash2 className="size-4" /> Hapus
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
