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
  FormulirPermintaanForm,
  type FormulirPermintaanPayload,
} from '@/modules/sitatan/components/formulir-permintaan-form'
import type { SuratKeluarItem } from '@/modules/sitatan/data/mock-surat-keluar'

export interface FormulirPermintaanItem extends SuratKeluarItem {
  isSisip?: boolean
  kodeKlasifikasi?: string
  isiSurat?: string
  catatan?: string
  useEsign?: boolean
}

interface FormulirPermintaanModalProps {
  isOpen: boolean
  onClose: () => void
  defaultTahun: string
  existingItems: FormulirPermintaanItem[]
  onAddItem: (item: FormulirPermintaanItem) => void
}
const BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember',
]

function getTodayWIBISO(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function getNextSequence(items: FormulirPermintaanItem[], tahun: string): number {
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

export function FormulirPermintaanModal({
  isOpen,
  onClose,
  defaultTahun,
  existingItems,
  onAddItem,
}: FormulirPermintaanModalProps) {
  const [fpPayload, setFpPayload] = React.useState<FormulirPermintaanPayload | null>(null)
  const todayISO = React.useMemo(() => getTodayWIBISO(), [])
  const handleSimpan = () => {
    if (!fpPayload) return
    if (fpPayload.isSisip && !fpPayload.tanggalManual) {
      toast.error('Tanggal Surat wajib diisi untuk Surat Sisip.')
      return
    }
    if (fpPayload.isSisip && fpPayload.tanggalManual > todayISO) {
      toast.error('Tanggal Surat Sisip tidak boleh melewati hari ini.')
      return
    }
    if (!fpPayload.isiSurat.trim()) {
      toast.error('Isi Surat wajib diisi.')
      return
    }
    if (!fpPayload.kodeKlasifikasi) {
      toast.error('Silakan pilih Subkode / Klasifikasi arsip.')
      return
    }
    if (!fpPayload.kepada.trim()) {
      toast.error('Kepada wajib diisi.')
      return
    }

    const tanggalSort = fpPayload.isSisip ? fpPayload.tanggalManual : todayISO
    const baseDate = new Date(`${tanggalSort}T00:00:00`)
    if (Number.isNaN(baseDate.getTime())) {
      toast.error('Format tanggal surat tidak valid.')
      return
    }
    const tahunSurat = fpPayload.isSisip ? String(baseDate.getFullYear()) : defaultTahun
    const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSurat}`
    const urut = String(getNextSequence(existingItems, tahunSurat)).padStart(3, '0')
    const sisipSuffix = fpPayload.isSisip ? '.1' : ''
    const nomorResmi = `FP-${urut}${sisipSuffix}/32180/${fpPayload.kodeKlasifikasi}/${tahunSurat}`
    const isiTrimmed = fpPayload.isiSurat.trim()
    onAddItem({
      id: Date.now(),
      tahun: tahunSurat,
      jenisSurat: 'Formulir Permintaan',
      naskahDinas: isiTrimmed.slice(0, 80),
      nomor: nomorResmi,
      tanggal: tanggalDisplay,
      tanggalSort,
      kepada: fpPayload.kepada.trim(),
      penginput: 'admin3218',
      status: 'aktif',
      isSisip: fpPayload.isSisip,
      kodeKlasifikasi: fpPayload.kodeKlasifikasi,
      isiSurat: isiTrimmed,
      catatan: fpPayload.catatan.trim(),
      useEsign: fpPayload.useEsign,
    })
    toast.success(`Formulir Permintaan berhasil disimpan (${nomorResmi}).`)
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
              Tambah Formulir Permintaan
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            Tanggal diisi otomatis. Surat Sisip dapat memakai tanggal manual. Nomor resmi ditetapkan saat disimpan.
          </DialogDescription>
        </DialogHeader>
        <div className="py-2">
          <FormulirPermintaanForm tahunSurat={defaultTahun} onChange={setFpPayload} />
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
