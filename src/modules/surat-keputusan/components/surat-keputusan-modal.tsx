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
  SuratKeputusanForm,
  type SuratKeputusanPayload,
} from '@/modules/sitatan/components/surat-keputusan-form'
import type { SuratKeluarItem } from '@/modules/sitatan/data/mock-surat-keluar'

interface SuratKeputusanModalProps {
  isOpen: boolean
  onClose: () => void
  defaultTahun: string
  existingItems: SuratKeluarItem[]
  onAddItem: (item: SuratKeluarItem) => void
}

const BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember',
]
function formatTanggalIndo(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return `${d.getDate()} ${BULAN_ID[d.getMonth()]} ${d.getFullYear()}`
}

function formatRupiah(raw: string): string {
  const digits = raw.trim().replace(/[.,]00$/, '').replace(/[^\d]/g, '')
  if (!digits) return raw.trim()
  const num = Number.parseInt(digits, 10)
  if (Number.isNaN(num)) return raw.trim()
  return `Rp${num.toLocaleString('id-ID')}`
}

function getNextSequence(items: SuratKeluarItem[], tahun: string): number {
  let max = 0
  for (const item of items) {
    if (item.tahun !== tahun) continue
    const match = item.nomor.match(/^(\d+)/)
    if (match) {
      const num = Number.parseInt(match[1], 10)
      if (num > max) max = num
    }
  }
  return max + 1
}

export function SuratKeputusanModal({
  isOpen,
  onClose,
  defaultTahun,
  existingItems,
  onAddItem,
}: SuratKeputusanModalProps) {
  const [skPayload, setSkPayload] = React.useState<SuratKeputusanPayload | null>(null)

  const daftarSkSebelumnya = React.useMemo(
    () => existingItems.map((i) => ({ nomor: i.nomor, perihal: i.naskahDinas })),
    [existingItems],
  )

  const handleSimpan = () => {
    if (!skPayload) return
    if (skPayload.jenisSk === 'perubahan_sk' && !skPayload.skSebelumnya.trim()) {
      toast.error('Pilih atau isi nomor SK sebelumnya yang diubah.')
      return
    }
    const kegiatanKosong = skPayload.kegiatanList.some(
      (k) =>
        !k.namaKegiatan.trim() ||
        !k.bebanAnggaran.trim() ||
        !k.harga.trim() ||
        !k.satuan.trim(),
    )
    if (kegiatanKosong) {
      toast.error('Lengkapi seluruh field Kegiatan dan Pembebanan.')
      return
    }
    if (!skPayload.tentang.trim()) {
      toast.error('Field Tentang wajib diisi.')
      return
    }
    if (skPayload.menimbangList.some((m) => !m.isi.trim())) {
      toast.error('Seluruh poin Menimbang wajib diisi.')
      return
    }
    if (!skPayload.memutuskanKesatu.trim()) {
      toast.error('Memutuskan Kesatu wajib diisi.')
      return
    }
    if (!skPayload.tanggalSk || !skPayload.tanggalMulai || !skPayload.tanggalSelesai) {
      toast.error('Tanggal SK, Mulai, dan Selesai kegiatan wajib diisi.')
      return
    }
    if (skPayload.tanggalMulai < skPayload.tanggalSk) {
      toast.error('Tanggal mulai harus sama atau setelah tanggal SK.')
      return
    }
    if (!skPayload.organikTerpilih.length && !skPayload.mitraTerpilih.length) {
      toast.error('Pilih minimal satu Organik atau Mitra Statistik.')
      return
    }
    if (!skPayload.pembuatDaftar) {
      toast.error('Pembuat Daftar wajib dipilih.')
      return
    }
    const baseDate = new Date(`${skPayload.tanggalSk}T00:00:00`)
    if (Number.isNaN(baseDate.getTime())) {
      toast.error('Format tanggal SK tidak valid.')
      return
    }
    const tahunSk = String(baseDate.getFullYear())
    const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSk}`
    const urut = String(getNextSequence(existingItems, tahunSk)).padStart(3, '0')
    const sisip = skPayload.isSisip ? '.1' : ''
    const nomorSk = `${urut}${sisip}`
    const nomorResmi = `${nomorSk}/32180/KP.300/${tahunSk}`
    const rincianHonor = skPayload.kegiatanList.map((k) => ({
      uraian: k.namaKegiatan.trim(),
      besaran: formatRupiah(k.harga),
      satuan: k.satuan.trim(),
    }))
    const petugas = [
      ...skPayload.organikTerpilih.map((nama) => ({ nama: nama.trim(), jabatan: 'Pegawai Organik', status: 'Organik' })),
      ...skPayload.mitraTerpilih.map((nama) => ({ nama: nama.trim(), jabatan: 'Mitra Statistik', status: 'Mitra' })),
    ].map((p, idx) => ({ no: `${idx + 1}.`, ...p }))
    const total = skPayload.organikTerpilih.length + skPayload.mitraTerpilih.length

    onAddItem({
      id: Date.now(),
      tahun: tahunSk,
      jenisSurat: 'Surat Keputusan',
      subJenis: skPayload.jenisSk === 'perubahan_sk' ? 'Perubahan' : 'Penetapan',
      naskahDinas: skPayload.tentang.trim(),
      nomor: nomorResmi,
      tanggal: tanggalDisplay,
      tanggalSort: skPayload.tanggalSk,
      kepada: `${total} Pelaksana Kegiatan`,
      penginput: 'admin3218',
      status: 'aktif',
      skData: {
        nomorSk,
        tahunAnggaran: tahunSk,
        tentang: skPayload.tentang.trim(),
        tanggalMulai: formatTanggalIndo(skPayload.tanggalMulai),
        tanggalSelesai: formatTanggalIndo(skPayload.tanggalSelesai),
        rincianHonor,
        petugas,
      },
    })
    toast.success(`Surat Keputusan berhasil disimpan (${nomorResmi}).`)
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
              Tambah Surat Keputusan
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            Khusus penetapan atau perubahan SK. Nomor resmi ditetapkan saat disimpan.
          </DialogDescription>
        </DialogHeader>
        <div className="py-2">
          <SuratKeputusanForm
            tahunSurat={defaultTahun}
            daftarSkSebelumnya={daftarSkSebelumnya}
            onChange={setSkPayload}
          />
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
