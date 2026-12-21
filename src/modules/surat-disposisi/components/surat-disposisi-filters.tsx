'use client'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { PegawaiRingkas, SifatSurat, SuratArsipFilter } from '../types/surat-disposisi.type'
import { getTahunOptions, SIFAT_SURAT_LABEL } from '../utils/surat-disposisi.util'

const ALL = 'ALL'
const ARSIP_LABEL: Record<SuratArsipFilter, string> = { all: 'Semua Status Arsip', ada: 'Sudah Berarsip', belum: 'Belum Berarsip' }

type FiltersProps = {
  mode: 'surat' | 'disposisi'
  sifat?: SifatSurat
  arsip: SuratArsipFilter
  tahun?: number
  pegawaiId?: string
  pegawaiOptions: PegawaiRingkas[]
  hasActiveFilter: boolean
  onSifatChange: (v: SifatSurat | undefined) => void
  onArsipChange: (v: SuratArsipFilter) => void
  onTahunChange: (v: number | undefined) => void
  onPegawaiIdChange: (v: string | undefined) => void
  onReset: () => void
}

export function SuratDisposisiFilters({ mode, sifat, arsip, tahun, pegawaiId, pegawaiOptions, hasActiveFilter, onSifatChange, onArsipChange, onTahunChange, onPegawaiIdChange, onReset }: FiltersProps) {
  const tahunOptions = getTahunOptions()
  const pegawaiLabel = pegawaiOptions.find((p) => p.id === pegawaiId)?.nama ?? 'Semua Pegawai'
  return (
    <div className='flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center'>
      {mode === 'surat' ? (
        <>
          <Select value={sifat ?? ALL} onValueChange={(v) => onSifatChange(v && v !== ALL ? (v as SifatSurat) : undefined)}>
            <SelectTrigger className='w-full sm:w-44'><SelectValue>{sifat ? SIFAT_SURAT_LABEL[sifat] : 'Semua Sifat'}</SelectValue></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Semua Sifat</SelectItem>
              <SelectItem value='BIASA'>Biasa</SelectItem>
              <SelectItem value='PENTING'>Penting</SelectItem>
            </SelectContent>
          </Select>
          <Select value={arsip} onValueChange={(v) => onArsipChange(v === 'ada' || v === 'belum' ? v : 'all')}>
            <SelectTrigger className='w-full sm:w-48'><SelectValue>{ARSIP_LABEL[arsip]}</SelectValue></SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Semua Status Arsip</SelectItem>
              <SelectItem value='ada'>Sudah Berarsip</SelectItem>
              <SelectItem value='belum'>Belum Berarsip</SelectItem>
            </SelectContent>
          </Select>
        </>
      ) : (
        <Select value={pegawaiId ?? ALL} onValueChange={(v) => onPegawaiIdChange(v && v !== ALL ? v : undefined)}>
          <SelectTrigger className='w-full sm:w-60'><SelectValue>{pegawaiLabel}</SelectValue></SelectTrigger>
          <SelectContent className='max-h-72'>
            <SelectItem value={ALL}>Semua Pegawai</SelectItem>
            {pegawaiOptions.map((p) => <SelectItem key={p.id} value={p.id}>{p.nama}</SelectItem>)}
          </SelectContent>
        </Select>
      )}
      <Select value={tahun ? String(tahun) : ALL} onValueChange={(v) => onTahunChange(v && v !== ALL ? Number(v) : undefined)}>
        <SelectTrigger className='w-full sm:w-40'><SelectValue>{tahun ? `Tahun ${tahun}` : 'Semua Tahun'}</SelectValue></SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Semua Tahun</SelectItem>
          {tahunOptions.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
        </SelectContent>
      </Select>
      {hasActiveFilter && (
        <Button type='button' variant='ghost' size='sm' onClick={onReset} className='cursor-pointer gap-1.5 text-muted-foreground hover:text-foreground'><RotateCcw className='size-3.5' /><span>Reset</span></Button>
      )}
    </div>
  )
}
