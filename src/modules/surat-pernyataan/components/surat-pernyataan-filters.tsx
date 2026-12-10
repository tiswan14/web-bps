
'use client'

import {
  Archive,
  FilePenLine,
  FolderCheck,
  MapPin,
  MapPinned,
  RotateCcw,
  Route,
  Users,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { usePegawaiOptions } from '../hooks/use-pegawai-options'

import type {
  JenisPerjalanan,
  StatusArsipFilter,
} from '../types/surat-pernyataan.type'

const ALL = 'ALL'

const JENIS_LABEL: Record<JenisPerjalanan, string> = {
  DALAM_KOTA: 'Dalam Kota',
  LUAR_KOTA: 'Luar Kota',
}

const STATUS_LABEL: Record<StatusArsipFilter, string> = {
  DRAFT: 'Draft',
  DIARSIPKAN: 'Diarsipkan',
}

type SuratPernyataanFiltersProps = {
  jenisPerjalanan?: JenisPerjalanan
  statusArsip?: StatusArsipFilter
  pegawaiId?: string
  hasActiveFilter: boolean
  onJenisPerjalananChange: (value: JenisPerjalanan | undefined) => void
  onStatusArsipChange: (value: StatusArsipFilter | undefined) => void
  onPegawaiIdChange: (value: string | undefined) => void
  onReset: () => void
}

export function SuratPernyataanFilters({
  jenisPerjalanan,
  statusArsip,
  pegawaiId,
  hasActiveFilter,
  onJenisPerjalananChange,
  onStatusArsipChange,
  onPegawaiIdChange,
  onReset,
}: SuratPernyataanFiltersProps) {
  const pegawaiOptions = usePegawaiOptions()

  const pegawaiLabel =
    pegawaiOptions.find((item) => item.id === pegawaiId)?.nama ??
    'Semua Pegawai'

  return (
    <div className='flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center'>
      {/* Jenis Perjalanan */}
      <Select
        value={jenisPerjalanan ?? ALL}
        onValueChange={(value) =>
          onJenisPerjalananChange(
            value && value !== ALL ? (value as JenisPerjalanan) : undefined,
          )
        }
      >
        <SelectTrigger className='h-10 w-full gap-2 sm:w-44'>
          <MapPin className='size-4 shrink-0 text-muted-foreground' />
          <SelectValue>
            {jenisPerjalanan ? JENIS_LABEL[jenisPerjalanan] : 'Semua Jenis'}
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value={ALL}>
            <span className='flex items-center gap-2'>
              <MapPin className='size-4 text-muted-foreground' />
              Semua Jenis
            </span>
          </SelectItem>

          <SelectItem value='DALAM_KOTA'>
            <span className='flex items-center gap-2'>
              <MapPinned className='size-4 text-primary' />
              {JENIS_LABEL.DALAM_KOTA}
            </span>
          </SelectItem>

          <SelectItem value='LUAR_KOTA'>
            <span className='flex items-center gap-2'>
              <Route className='size-4 text-blue-600 dark:text-blue-400' />
              {JENIS_LABEL.LUAR_KOTA}
            </span>
          </SelectItem>
        </SelectContent>
      </Select>

      {/* Status Arsip */}
      <Select
        value={statusArsip ?? ALL}
        onValueChange={(value) =>
          onStatusArsipChange(
            value && value !== ALL ? (value as StatusArsipFilter) : undefined,
          )
        }
      >
        <SelectTrigger className='h-10 w-full gap-2 sm:w-48'>
          <Archive className='size-4 shrink-0 text-muted-foreground' />
          <SelectValue>
            {statusArsip ? STATUS_LABEL[statusArsip] : 'Semua Status'}
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value={ALL}>
            <span className='flex items-center gap-2'>
              <Archive className='size-4 text-muted-foreground' />
              Semua Status
            </span>
          </SelectItem>

          <SelectItem value='DRAFT'>
            <span className='flex items-center gap-2'>
              <FilePenLine className='size-4 text-orange-600 dark:text-orange-400' />
              Draft
            </span>
          </SelectItem>

          <SelectItem value='DIARSIPKAN'>
            <span className='flex items-center gap-2'>
              <FolderCheck className='size-4 text-green-600 dark:text-green-400' />

              Diarsipkan
            </span>
          </SelectItem>
        </SelectContent>
      </Select>

      {/* Pegawai */}
      <Select
        value={pegawaiId ?? ALL}
        onValueChange={(value) =>
          onPegawaiIdChange(value && value !== ALL ? value : undefined)
        }
      >
        <SelectTrigger className='h-10 w-full gap-2 sm:w-80'>
          <Users className='size-4 shrink-0 text-muted-foreground' />
          <SelectValue>{pegawaiLabel}</SelectValue>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value={ALL}>Semua Pegawai</SelectItem>

          {pegawaiOptions.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              {item.nama}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Reset */}
      {hasActiveFilter && (
        <Button
          type='button'
          variant='ghost'
          size='icon'
          onClick={onReset}
          className='size-9 shrink-0 text-muted-foreground hover:text-destructive'
          title='Reset filter'
          aria-label='Reset filter'
        >
          <RotateCcw className='size-4' />
        </Button>
      )}
    </div>
  )
}
