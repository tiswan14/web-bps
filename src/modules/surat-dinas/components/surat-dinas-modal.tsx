'use client'

import * as React from 'react'
import { FileText, X } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  SuratDinasForm,
  type SuratDinasPayload,
} from '@/modules/sitatan/components/surat-dinas-form'
import type { SuratKeluarItem } from '@/modules/sitatan/data/mock-surat-keluar'

export interface SuratDinasItem extends SuratKeluarItem {
  sifat?: string
  isiSurat?: string
  catatan?: string
  useEsign?: boolean
}

interface SuratDinasModalProps {
  isOpen: boolean
  onClose: () => void
  defaultTahun: string
  existingItems: SuratDinasItem[]
  onAddItem: (item: SuratDinasItem) => void
}

const BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember',
]
function getTodayISO(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getNextSequence(items: SuratDinasItem[], tahun: string): number {
  let max = 0
  for (const item of items) {
    if (item.tahun !== tahun) continue
    const match = item.nomor.match(/^(?:[A-Z]+-)?(\d+)/)
    if (match) {
      const num = Number.parseInt(match[1], 10)
      if (num > max) max = num
    }
  }
  return max + 1
}

export function SuratDinasModal({
  isOpen,
  onClose,
  defaultTahun,
  existingItems,
  onAddItem,
}: SuratDinasModalProps) {
  const [sdPayload, setSdPayload] = React.useState<SuratDinasPayload | null>(null)
  const todayISO = React.useMemo(() => getTodayISO(), [])

  const handleSimpan = () => {
    if (!sdPayload) return
    if (sdPayload.isSisip && !sdPayload.tanggalManual) {
      toast.error('Tanggal Surat wajib diisi untuk Surat Sisip.')
      return
    }
    if (sdPayload.isSisip && sdPayload.tanggalManual > todayISO) {
      toast.error('Tanggal Surat Sisip tidak boleh melewati hari ini.')
      return
    }
    if (!sdPayload.isiSurat.trim()) {
      toast.error('Isi Surat wajib diisi.')
      return
    }
    if (!sdPayload.kodeKlasifikasi) {
      toast.error('Silakan pilih Subkode / Klasifikasi arsip.')
      return
    }
    if (!sdPayload.sifat) {
      toast.error('Silakan pilih Sifat surat.')
      return
    }
    if (!sdPayload.perihal.trim()) {
      toast.error('Perihal wajib diisi.')
      return
    }
    if (!sdPayload.kepada.trim()) {
      toast.error('Kepada wajib diisi.')
      return
    }

    const tanggalSort = sdPayload.isSisip ? sdPayload.tanggalManual : todayISO
    const baseDate = new Date(`${tanggalSort}T00:00:00`)
    if (Number.isNaN(baseDate.getTime())) {
      toast.error('Format tanggal surat tidak valid.')
      return
    }
    const tahunSurat = sdPayload.isSisip
      ? String(baseDate.getFullYear())
      : defaultTahun
    const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSurat}`
    const urut = String(getNextSequence(existingItems, tahunSurat)).padStart(3, '0')
    const sisipSuffix = sdPayload.isSisip ? '.1' : ''
    const nomorResmi = `${sdPayload.sifat}-${urut}${sisipSuffix}/32180/${sdPayload.kodeKlasifikasi}/${tahunSurat}`
    onAddItem({
      id: Date.now(),
      tahun: tahunSurat,
      jenisSurat: 'Surat Dinas',
      naskahDinas: sdPayload.perihal.trim(),
      nomor: nomorResmi,
      tanggal: tanggalDisplay,
      tanggalSort,
      kepada: sdPayload.kepada.trim(),
      penginput: 'admin3218',
      status: 'aktif',
      sifat: sdPayload.sifat,
      isiSurat: sdPayload.isiSurat.trim(),
      catatan: sdPayload.catatan.trim(),
      useEsign: sdPayload.useEsign,
    })
    toast.success(`Surat Dinas berhasil disimpan (${nomorResmi}).`)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[90vh] w-[95vw] max-w-[780px] overflow-x-hidden overflow-y-auto p-6 sm:max-w-[780px]">
        <DialogHeader className="space-y-1 text-left">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
              <FileText className="h-4 w-4" />
            </div>
            <DialogTitle className="text-lg font-semibold text-foreground">
              Tambah Surat Dinas
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            Tanggal diisi otomatis. Surat Sisip dapat memakai tanggal manual. Nomor resmi ditetapkan saat disimpan.
          </DialogDescription>
        </DialogHeader>
        <div className="py-2">
          <SuratDinasForm tahunSurat={defaultTahun} onChange={setSdPayload} />
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} className="gap-1.5">
            <X className="h-3.5 w-3.5" />
            Batal
          </Button>
          <Button type="button" onClick={handleSimpan}>
            Simpan dan Tetapkan Nomor
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
