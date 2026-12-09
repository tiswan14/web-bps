'use client'

import { Archive, FilePenLine, FolderCheck, RotateCcw, Users } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import type {
  PegawaiOption,
  StatusDaftarPengeluaranRiil,
} from '../types/daftar-pengeluaran-riil.type'

const ALL = 'ALL'

const STATUS_LABEL: Record<StatusDaftarPengeluaranRiil, string> = {
  DRAFT: 'Draft',
  DIARSIPKAN: 'Diarsipkan',
}

type DaftarPengeluaranRiilFiltersProps = {
  status?: StatusDaftarPengeluaranRiil
  pegawaiId?: string
  pegawaiOptions: PegawaiOption[]
  hasActiveFilter: boolean
  onStatusChange: (value: StatusDaftarPengeluaranRiil | undefined) => void
  onPegawaiIdChange: (value: string | undefined) => void
  onReset: () => void
}

export function DaftarPengeluaranRiilFilters({
  status,
  pegawaiId,
  pegawaiOptions,
  hasActiveFilter,
  onStatusChange,
  onPegawaiIdChange,
  onReset,
}: DaftarPengeluaranRiilFiltersProps) {
  const pegawaiLabel =
    pegawaiOptions.find((item) => item.id === pegawaiId)?.nama ??
    'Semua Pelaksana'

  return (
    <div className='flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center'>
      <Select
        value={status ?? ALL}
        onValueChange={(value) =>
          onStatusChange(
            value && value !== ALL
              ? (value as StatusDaftarPengeluaranRiil)
              : undefined,
          )
        }
      >
        <SelectTrigger className='h-10 w-full gap-2 sm:w-48'>
          <Archive className='size-4 shrink-0 text-primary' />
          <SelectValue>{status ? STATUS_LABEL[status] : 'Semua Status'}</SelectValue>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value={ALL}>
            <span className='flex items-center gap-2'>
              <Archive className='size-4 text-primary' />
              Semua Status
            </span>
          </SelectItem>

          <SelectItem value='DRAFT'>
            <span className='flex items-center gap-2'>
              <FilePenLine className='size-4 text-primary' />
              Draft
            </span>
          </SelectItem>

          <SelectItem value='DIARSIPKAN'>
            <span className='flex items-center gap-2'>
              <FolderCheck className='size-4 text-primary' />
              Diarsipkan
            </span>
          </SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={pegawaiId ?? ALL}
        onValueChange={(value) =>
          onPegawaiIdChange(value && value !== ALL ? value : undefined)
        }
      >
        <SelectTrigger className='h-10 w-full gap-2 sm:w-80'>
          <Users className='size-4 shrink-0 text-primary' />
          <SelectValue>{pegawaiLabel}</SelectValue>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value={ALL}>Semua Pelaksana</SelectItem>

          {pegawaiOptions.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              {item.nama}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasActiveFilter && (
        <Button
          type='button'
          variant='ghost'
          size='icon'
          onClick={onReset}
          className='size-9 shrink-0 text-muted-foreground hover:text-primary'
          title='Reset filter'
          aria-label='Reset filter'
        >
          <RotateCcw className='size-4' />
        </Button>
      )}
    </div>
  )
}
