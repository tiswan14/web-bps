'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FilePlus2,
  FileText,
  ListChecks,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { SuratPengantar, SuratPengantarItem } from '../types'

interface PegawaiOption {
  id: string
  nama: string
  nipBaru?: string | null
  nip?: string | null
  jabatan?: string | null
  namaJabatan?: string | null
  jabatanFungsional?: string | null
  pangkat?: string | null
  golongan?: string | null
}

interface SuratPengantarModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData?: SuratPengantar | null
  onSubmit: (data: SuratPengantar) => void
}

const STEPS = [
  {
    id: 1,
    title: 'Informasi Surat',
    subtitle: 'Nomor, tujuan, tempat, dan tanggal surat.',
    icon: FileText,
  },
  {
    id: 2,
    title: 'Daftar Naskah',
    subtitle: 'Naskah dinas atau barang yang dikirimkan.',
    icon: ListChecks,
  },
  {
    id: 3,
    title: 'Pengirim & Penerima',
    subtitle: 'Pengirim dari pegawai dan penerima instansi lain.',
    icon: User,
  },
] as const

function extractArray<T>(json: unknown): T[] {
  if (Array.isArray(json)) return json as T[]
  if (json && typeof json === 'object' && 'data' in json) {
    const inner = (json as { data: unknown }).data
    if (Array.isArray(inner)) return inner as T[]
  }
  return []
}

function getPegawaiNip(p: PegawaiOption): string {
  return (p.nipBaru || p.nip || '').trim()
}

function getPegawaiJabatan(p: PegawaiOption): string {
  return (
    p.jabatan ||
    p.namaJabatan ||
    p.jabatanFungsional ||
    p.pangkat ||
    ''
  ).trim()
}

function createEmptyItem(): SuratPengantarItem {
  return {
    id: crypto.randomUUID(),
    naskah: '',
    banyaknya: '',
    keterangan: '',
  }
}

export function SuratPengantarModal({
  open,
  onOpenChange,
  initialData,
  onSubmit,
}: SuratPengantarModalProps) {
  const isEdit = Boolean(initialData)
  const [step, setStep] = useState(1)

  // Step 1
  const [nomorSurat, setNomorSurat] = useState('')
  const [tempatSurat, setTempatSurat] = useState('Pangandaran')
  const [tanggalSurat, setTanggalSurat] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [tujuan, setTujuan] = useState('')

  // Step 2 (Dinamis)
  const [items, setItems] = useState<SuratPengantarItem[]>([createEmptyItem()])

  // Step 3 (Pengirim dari DB, Penerima manual)
  const [pengirimNama, setPengirimNama] = useState('')
  const [pengirimNip, setPengirimNip] = useState('')
  const [pengirimJabatan, setPengirimJabatan] = useState('')

  const [penerimaJabatan, setPenerimaJabatan] = useState('')
  const [penerimaNama, setPenerimaNama] = useState('')
  const [penerimaNip, setPenerimaNip] = useState('')

  // Master pegawai
  const [pegawaiList, setPegawaiList] = useState<PegawaiOption[]>([])
  const [loadingPegawai, setLoadingPegawai] = useState(false)
  const [searchPegawai, setSearchPegawai] = useState('')
  const [showPegawaiPicker, setShowPegawaiPicker] = useState(true)
  const [stepError, setStepError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    let active = true
    const fetchPegawai = async () => {
      setLoadingPegawai(true)
      try {
        const res = await fetch('/api/pegawai')
        if (!active) return
        if (res.ok) {
          const json = await res.json()
          setPegawaiList(extractArray<PegawaiOption>(json))
        }
      } catch (err) {
        console.error('Gagal mengambil data pegawai:', err)
      } finally {
        if (active) setLoadingPegawai(false)
      }
    }

    fetchPegawai()

    setStep(1)
    setStepError(null)
    setSearchPegawai('')

    if (initialData) {
      setNomorSurat(initialData.nomorSurat)
      setTempatSurat(initialData.tempatSurat)
      setTanggalSurat(initialData.tanggalSurat)
      setTujuan(initialData.tujuan)
      setItems(
        initialData.items.length > 0 ? initialData.items : [createEmptyItem()]
      )
      setPengirimNama(initialData.pengirimNama)
      setPengirimNip(initialData.pengirimNip)
      setPengirimJabatan(initialData.pengirimJabatan)
      setPenerimaJabatan(initialData.penerimaJabatan)
      setPenerimaNama(initialData.penerimaNama)
      setPenerimaNip(initialData.penerimaNip || '')
      setShowPegawaiPicker(false)
    } else {
      setNomorSurat('')
      setTempatSurat('Pangandaran')
      setTanggalSurat(new Date().toISOString().split('T')[0])
      setTujuan('')
      setItems([createEmptyItem()])
      setPengirimNama('')
      setPengirimNip('')
      setPengirimJabatan('')
      setPenerimaJabatan('')
      setPenerimaNama('')
      setPenerimaNip('')
      setShowPegawaiPicker(true)
    }

    return () => {
      active = false
    }
  }, [open, initialData])

  const filteredPegawai = useMemo(() => {
    const q = searchPegawai.trim().toLowerCase()
    if (!q) return pegawaiList
    return pegawaiList.filter(
      (p) =>
        p.nama.toLowerCase().includes(q) ||
        getPegawaiNip(p).toLowerCase().includes(q) ||
        getPegawaiJabatan(p).toLowerCase().includes(q)
    )
  }, [pegawaiList, searchPegawai])

  const handleTogglePengirim = (p: PegawaiOption) => {
    const nip = getPegawaiNip(p)
    const jabatan = getPegawaiJabatan(p)
    const isSame = pengirimNip === nip && pengirimNama === p.nama
    if (isSame) {
      setPengirimNama('')
      setPengirimNip('')
      setPengirimJabatan('')
      return
    }
    setPengirimNama(p.nama)
    setPengirimNip(nip)
    setPengirimJabatan(jabatan)
    setShowPegawaiPicker(false)
    setSearchPegawai('')
  }

  const handleItemChange = (
    id: string,
    field: keyof Omit<SuratPengantarItem, 'id'>,
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    )
  }

  const handleAddRow = () => {
    setItems((prev) => [...prev, createEmptyItem()])
  }

  const handleRemoveRow = (id: string) => {
    setItems((prev) =>
      prev.length > 1 ? prev.filter((i) => i.id !== id) : prev
    )
  }

  const validateStep = (targetStep: number) => {
    setStepError(null)
    if (targetStep === 1) {
      if (
        !nomorSurat.trim() ||
        !tempatSurat.trim() ||
        !tanggalSurat.trim() ||
        !tujuan.trim()
      ) {
        setStepError(
          'Lengkapi Nomor Surat, Tujuan (Yth.), Tempat, dan Tanggal Surat.'
        )
        return false
      }
    }
    if (targetStep === 2) {
      const hasEmpty = items.some(
        (i) => !i.naskah.trim() || !i.banyaknya.trim()
      )
      if (items.length === 0 || hasEmpty) {
        setStepError(
          'Setiap baris wajib mengisi kolom Naskah Dinas/Barang dan Banyaknya.'
        )
        return false
      }
    }
    return true
  }

  const handleNext = () => {
    if (!validateStep(step)) return
    setStep((prev) => Math.min(prev + 1, STEPS.length))
  }

  const handlePrev = () => {
    setStepError(null)
    setStep((prev) => Math.max(prev - 1, 1))
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateStep(1) || !validateStep(2)) return
    if (
      !pengirimNama.trim() ||
      !pengirimNip.trim() ||
      !pengirimJabatan.trim()
    ) {
      setStepError('Pilih atau lengkapi data Pengirim (Nama, NIP, Jabatan).')
      return
    }
    if (!penerimaJabatan.trim() || !penerimaNama.trim()) {
      setStepError('Lengkapi Nama Jabatan dan Nama Lengkap Penerima.')
      return
    }

    onSubmit({
      id: initialData?.id ?? crypto.randomUUID(),
      nomorSurat,
      tempatSurat,
      tanggalSurat,
      tujuan,
      items,
      pengirimNama,
      pengirimNip,
      pengirimJabatan,
      penerimaJabatan,
      penerimaNama,
      penerimaNip: penerimaNip || undefined,
    })
    onOpenChange(false)
  }

  const currentStep = STEPS[step - 1]
  const CurrentIcon = currentStep.icon
  const progressPercent = Math.round((step / STEPS.length) * 100)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader className="pr-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {isEdit ? (
                <Pencil className="size-5" />
              ) : (
                <FilePlus2 className="size-5" />
              )}
            </div>
            <div className="min-w-0 space-y-1">
              <DialogTitle>
                {isEdit ? 'Edit Surat Pengantar' : 'Buat Surat Pengantar'}
              </DialogTitle>
              <DialogDescription>
                {isEdit
                  ? 'Perbarui informasi surat pengantar dan daftar naskah yang dikirimkan.'
                  : 'Lengkapi informasi surat, daftar naskah/barang, serta data pengirim dan penerima.'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Step Header & Progress */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <CurrentIcon className="size-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">
                  Langkah {step} dari {STEPS.length}
                </div>
                <div className="text-xs text-muted-foreground">
                  {currentStep.subtitle}
                </div>
              </div>
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              {progressPercent}%
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {STEPS.map((s) => (
              <div
                key={s.id}
                className={`h-1 rounded-full transition-colors ${
                  s.id <= step ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 border-b pb-2">
            {STEPS.map((s) => {
              const Icon = s.icon
              const active = s.id === step
              const completed = s.id < step
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (s.id < step || validateStep(step)) {
                      setStepError(null)
                      setStep(s.id)
                    }
                  }}
                  className={`flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'text-primary'
                      : completed
                        ? 'text-foreground hover:bg-muted/50'
                        : 'text-muted-foreground hover:bg-muted/50'
                  }`}
                >
                  <Icon className="size-4" />
                  <span>{s.title}</span>
                </button>
              )
            })}
          </div>
        </div>

        {stepError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {stepError}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          <div className="rounded-xl border bg-card p-5 space-y-5">
            {step === 1 && (
              <>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold">Informasi Surat</h3>
                  <p className="text-xs text-muted-foreground">
                    Identitas, tujuan pengiriman, dan tanggal surat pengantar.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="nomorSurat">
                      Nomor Surat <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="nomorSurat"
                      placeholder="Contoh: 030/DSC-BPS/XII/2026"
                      value={nomorSurat}
                      onChange={(e) => setNomorSurat(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="tujuan">
                      Yth. (Tujuan Surat){' '}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="tujuan"
                      placeholder="Contoh: Kepala Desa Wonoharjo"
                      value={tujuan}
                      onChange={(e) => setTujuan(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tempatSurat">
                      Tempat <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="tempatSurat"
                      placeholder="Pangandaran"
                      value={tempatSurat}
                      onChange={(e) => setTempatSurat(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tanggalSurat">
                      Tanggal Surat <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="tanggalSurat"
                      type="date"
                      value={tanggalSurat}
                      onChange={(e) => setTanggalSurat(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">
                      Daftar Naskah Dinas / Barang
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Tambahkan baris sesuai jumlah naskah atau barang yang
                      dikirimkan.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddRow}
                  >
                    <Plus className="mr-1.5 h-4 w-4" />
                    Tambah Baris
                  </Button>
                </div>

                <div className="space-y-3">
                  {items.map((item, index) => (
                    <div
                      key={item.id}
                      className="rounded-lg border bg-muted/20 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-muted-foreground">
                          Baris #{index + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          disabled={items.length === 1}
                          onClick={() => handleRemoveRow(item.id)}
                          title="Hapus baris"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                        <div className="space-y-1.5 md:col-span-6">
                          <Label htmlFor={`naskah-${item.id}`}>
                            Naskah Dinas / Barang{' '}
                            <span className="text-destructive">*</span>
                          </Label>
                          <Textarea
                            id={`naskah-${item.id}`}
                            rows={2}
                            placeholder="Contoh: Dokumen Desa Cinta Statistik Desa Wonoharjo Tahun 2026"
                            value={item.naskah}
                            onChange={(e) =>
                              handleItemChange(item.id, 'naskah', e.target.value)
                            }
                            required
                          />
                        </div>

                        <div className="space-y-1.5 md:col-span-3">
                          <Label htmlFor={`banyaknya-${item.id}`}>
                            Banyaknya{' '}
                            <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id={`banyaknya-${item.id}`}
                            placeholder="2 eksemplar"
                            value={item.banyaknya}
                            onChange={(e) =>
                              handleItemChange(
                                item.id,
                                'banyaknya',
                                e.target.value
                              )
                            }
                            required
                          />
                        </div>

                        <div className="space-y-1.5 md:col-span-3">
                          <Label htmlFor={`keterangan-${item.id}`}>
                            Keterangan
                          </Label>
                          <Input
                            id={`keterangan-${item.id}`}
                            placeholder="Dokumen cetak"
                            value={item.keterangan}
                            onChange={(e) =>
                              handleItemChange(
                                item.id,
                                'keterangan',
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                {/* PENGIRIM (Dari Data Pegawai) */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">
                        Pengirim (Data Pegawai)
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Pilih pengirim dari data pegawai BPS dengan mencentang
                        kotak di bawah.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowPegawaiPicker((prev) => !prev)}
                    >
                      <UserCheck className="mr-1.5 h-4 w-4" />
                      {showPegawaiPicker
                        ? 'Tutup Daftar'
                        : pengirimNama
                          ? 'Ganti Pengirim'
                          : 'Pilih dari Pegawai'}
                    </Button>
                  </div>

                  {showPegawaiPicker && (
                    <div className="space-y-2 rounded-lg border bg-muted/20 p-3">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Cari nama atau NIP pegawai..."
                          className="pl-9 bg-background"
                          value={searchPegawai}
                          onChange={(e) => setSearchPegawai(e.target.value)}
                        />
                      </div>
                      <div className="max-h-48 overflow-y-auto divide-y rounded-md border bg-background">
                        {loadingPegawai ? (
                          <div className="flex items-center justify-center py-6 text-xs text-muted-foreground">
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Memuat data pegawai...
                          </div>
                        ) : filteredPegawai.length === 0 ? (
                          <div className="py-6 text-center text-xs text-muted-foreground">
                            Pegawai tidak ditemukan.
                          </div>
                        ) : (
                          filteredPegawai.map((p) => {
                            const nip = getPegawaiNip(p)
                            const jabatan = getPegawaiJabatan(p)
                            const checked =
                              pengirimNip === nip && pengirimNama === p.nama
                            return (
                              <label
                                key={p.id}
                                className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors hover:bg-muted/50 ${
                                  checked ? 'bg-muted/60' : ''
                                }`}
                              >
                                <Checkbox
                                  checked={checked}
                                  onCheckedChange={() =>
                                    handleTogglePengirim(p)
                                  }
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm font-medium truncate">
                                    {p.nama}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {nip || '-'} • {jabatan || '-'}
                                  </div>
                                </div>
                                {checked && (
                                  <Check className="h-4 w-4 shrink-0 text-primary" />
                                )}
                              </label>
                            )
                          })
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="pengirimNama">
                        Nama Pengirim{' '}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="pengirimNama"
                        value={pengirimNama}
                        onChange={(e) => setPengirimNama(e.target.value)}
                        placeholder="Terisi otomatis dari pegawai"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pengirimNip">
                        NIP Pengirim <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="pengirimNip"
                        value={pengirimNip}
                        onChange={(e) => setPengirimNip(e.target.value)}
                        placeholder="Terisi otomatis dari pegawai"
                        required
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="pengirimJabatan">
                        Jabatan Pengirim{' '}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="pengirimJabatan"
                        value={pengirimJabatan}
                        onChange={(e) => setPengirimJabatan(e.target.value)}
                        placeholder="Terisi otomatis dari pegawai"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* PENERIMA (Manual Instansi Lain) */}
                <div className="border-t pt-5 space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold">
                      Penerima (Instansi Lain)
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Isi manual karena penerima berasal dari luar instansi BPS.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="penerimaJabatan">
                        Nama Jabatan Penerima{' '}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="penerimaJabatan"
                        value={penerimaJabatan}
                        onChange={(e) => setPenerimaJabatan(e.target.value)}
                        placeholder="Contoh: Kepala Desa Wonoharjo"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="penerimaNama">
                        Nama Lengkap Penerima{' '}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="penerimaNama"
                        value={penerimaNama}
                        onChange={(e) => setPenerimaNama(e.target.value)}
                        placeholder="Nama lengkap penerima"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="penerimaNip">
                        NIP Penerima (Opsional)
                      </Label>
                      <Input
                        id="penerimaNip"
                        value={penerimaNip}
                        onChange={(e) => setPenerimaNip(e.target.value)}
                        placeholder="Kosongkan jika bukan ASN"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Navigation */}
          <div className="flex items-center justify-between pt-2">
            <div>
              {step === 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Batal
                </Button>
              ) : (
                <Button type="button" variant="outline" onClick={handlePrev}>
                  <ArrowLeft className="mr-1.5 h-4 w-4" />
                  Kembali
                </Button>
              )}
            </div>

            <div>
              {step < STEPS.length ? (
                <Button type="button" onClick={handleNext}>
                  Lanjut
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit">
                  {isEdit ? 'Simpan Perubahan' : 'Simpan Surat'}
                </Button>
              )}
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
