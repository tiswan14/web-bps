'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FilePlus2,
  FileText,
  Loader2,
  Pencil,
  Search,
  Trash2,
  User,
  UserCheck,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import klasifikasiData from '@/modules/sitatan/data/klasifikasi-arsip-bps.json'
import type {
  JenisSuratKeterangan,
  OrangDiterangkan,
  SuratKeterangan,
} from '../types'

interface SubkodeItem {
  kode: string
  kode_lengkap: string
  uraian: string
  level: number
}

interface KodeUtamaItem {
  kode: string
  nama: string
  deskripsi: string
  kategori: string
  subkode: SubkodeItem[]
}

interface PegawaiOption {
  id: string
  nama: string
  nipBaru: string
  jabatan: string
  pangkat: string
  golongan: string
}

interface MitraOption {
  id: string
  nik: string
  nama: string
  pekerjaan: string | null
  kecamatan: string
}

interface SuratKeteranganModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData?: SuratKeterangan | null
  onSubmit: (data: SuratKeterangan) => void
}

const STEPS = [
  {
    id: 1,
    title: 'Informasi Surat',
    subtitle: 'Nomor, jenis, tempat, dan tanggal surat.',
    icon: FileText,
  },
  {
    id: 2,
    title: 'Yang Diterangkan',
    subtitle: 'Pihak atau peristiwa serta isi keterangan.',
    icon: Users,
  },
  {
    id: 3,
    title: 'Penandatangan',
    subtitle: 'Pejabat yang menandatangani surat.',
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

function getBulanTahun(tanggalISO: string) {
  const parts = tanggalISO.split('-')
  if (parts.length === 3) {
    return { tahun: parts[0], bulan: parts[1] }
  }
  const now = new Date()
  return {
    tahun: String(now.getFullYear()),
    bulan: String(now.getMonth() + 1).padStart(2, '0'),
  }
}

export function SuratKeteranganModal({
  open,
  onOpenChange,
  initialData,
  onSubmit,
}: SuratKeteranganModalProps) {
  const isEdit = Boolean(initialData)
  const [step, setStep] = useState(1)

  const [nomorSurat, setNomorSurat] = useState('')
  const [nomorUrut, setNomorUrut] = useState('')
  const [kodeSatker, setKodeSatker] = useState('32180')
  const [kodeUtama, setKodeUtama] = useState('')
  const [subkode, setSubkode] = useState('')
  const [jenis, setJenis] = useState<JenisSuratKeterangan>('SESEORANG')
  const [pejabatNama, setPejabatNama] = useState('')
  const [pejabatNip, setPejabatNip] = useState('')
  const [pejabatJabatan, setPejabatJabatan] = useState('')
  const [daftarOrang, setDaftarOrang] = useState<OrangDiterangkan[]>([])
  const [hariPeristiwa, setHariPeristiwa] = useState('')
  const [tanggalPeristiwa, setTanggalPeristiwa] = useState('')
  const [isiKeterangan, setIsiKeterangan] = useState('')
  const [tempatSurat, setTempatSurat] = useState('Parigi')
  const [tanggalSurat, setTanggalSurat] = useState(
    new Date().toISOString().split('T')[0]
  )

  const [pegawaiList, setPegawaiList] = useState<PegawaiOption[]>([])
  const [mitraList, setMitraList] = useState<MitraOption[]>([])
  const [loadingMaster, setLoadingMaster] = useState(false)

  const [searchPejabat, setSearchPejabat] = useState('')
  const [showPejabatPicker, setShowPejabatPicker] = useState(false)
  const [tabOrang, setTabOrang] = useState<'PEGAWAI' | 'MITRA'>('PEGAWAI')
  const [searchOrang, setSearchOrang] = useState('')
  const [stepError, setStepError] = useState<string | null>(null)

  const daftarKlasifikasi = klasifikasiData.klasifikasi as KodeUtamaItem[]

  const selectedKodeObj = useMemo(
    () => daftarKlasifikasi.find((item) => item.kode === kodeUtama),
    [daftarKlasifikasi, kodeUtama]
  )

  const selectedSubkodeObj = useMemo(
    () => selectedKodeObj?.subkode.find((sub) => sub.kode === subkode),
    [selectedKodeObj, subkode]
  )

  useEffect(() => {
    if (!open) return

    let active = true
    const fetchMasterData = async () => {
      setLoadingMaster(true)
      try {
        const [resPegawai, resMitra] = await Promise.all([
          fetch('/api/pegawai'),
          fetch('/api/mitra'),
        ])
        if (!active) return
        if (resPegawai.ok) {
          const json = await resPegawai.json()
          setPegawaiList(extractArray<PegawaiOption>(json))
        }
        if (resMitra.ok) {
          const json = await resMitra.json()
          setMitraList(extractArray<MitraOption>(json))
        }
      } catch (err) {
        console.error('Gagal mengambil data pegawai/mitra:', err)
      } finally {
        if (active) setLoadingMaster(false)
      }
    }

    fetchMasterData()

    queueMicrotask(() => {
      setStep(1)
      setStepError(null)
      setSearchPejabat('')
      setShowPejabatPicker(false)
      setSearchOrang('')
      setTabOrang('PEGAWAI')

      if (initialData) {
        setNomorSurat(initialData.nomorSurat)
        setJenis(initialData.jenis)
        setPejabatNama(initialData.pejabatNama)
        setPejabatNip(initialData.pejabatNip || '')
        setPejabatJabatan(initialData.pejabatJabatan)
        setDaftarOrang(initialData.daftarOrang || [])
        setHariPeristiwa(initialData.hariPeristiwa || '')
        setTanggalPeristiwa(initialData.tanggalPeristiwa || '')
        setIsiKeterangan(initialData.isiKeterangan)
        setTempatSurat(initialData.tempatSurat)
        setTanggalSurat(initialData.tanggalSurat)

        // Parse ulang format B-012/32180/KP.311/12/2026 jika cocok
        const match = initialData.nomorSurat.match(
          /^(?:[A-Z]-)?([^/]+)\/([^/]+)\/([A-Z0-9]+)\.([^/]+)\/(\d{2})\/(\d{4})$/i
        )
        if (match) {
          setNomorUrut(match[1])
          setKodeSatker(match[2])
          setKodeUtama(match[3].toUpperCase())
          setSubkode(match[4])
        } else {
          setNomorUrut('')
          setKodeSatker('32180')
          setKodeUtama('')
          setSubkode('')
        }
      } else {
        setNomorSurat('')
        setNomorUrut('')
        setKodeSatker('32180')
        setKodeUtama('')
        setSubkode('')
        setJenis('SESEORANG')
        setPejabatNama('')
        setPejabatNip('')
        setPejabatJabatan('Kepala Badan Pusat Statistik Kabupaten Pangandaran')
        setDaftarOrang([])
        setHariPeristiwa('')
        setTanggalPeristiwa('')
        setIsiKeterangan('')
        setTempatSurat('Parigi')
        setTanggalSurat(new Date().toISOString().split('T')[0])
      }

    })
    return () => {
      active = false
    }
  }, [open, initialData])

  // Susun otomatis nomorSurat saat komponen nomor diubah
  useEffect(() => {
    queueMicrotask(() => {
      if (!nomorUrut.trim() && !kodeUtama && !subkode) return
      const { bulan, tahun } = getBulanTahun(tanggalSurat)
      const urut = nomorUrut.trim() || '000'
      const satker = kodeSatker.trim() || '32180'
      const klasifikasi = selectedSubkodeObj
        ? selectedSubkodeObj.kode_lengkap || `${kodeUtama}.${subkode}`
        : kodeUtama || 'XX.000'

      setNomorSurat(`${urut}/${satker}/${klasifikasi}/${bulan}/${tahun}`)
    })
  }, [nomorUrut, kodeSatker, kodeUtama, subkode, selectedSubkodeObj, tanggalSurat])

  const filteredPejabat = useMemo(() => {
    const q = searchPejabat.trim().toLowerCase()
    if (!q) return pegawaiList
    return pegawaiList.filter(
      (p) =>
        p.nama.toLowerCase().includes(q) ||
        p.nipBaru.toLowerCase().includes(q) ||
        p.jabatan.toLowerCase().includes(q)
    )
  }, [pegawaiList, searchPejabat])

  const filteredPegawai = useMemo(() => {
    const q = searchOrang.trim().toLowerCase()
    if (!q) return pegawaiList
    return pegawaiList.filter(
      (p) =>
        p.nama.toLowerCase().includes(q) ||
        p.nipBaru.toLowerCase().includes(q) ||
        p.jabatan.toLowerCase().includes(q)
    )
  }, [pegawaiList, searchOrang])

  const filteredMitra = useMemo(() => {
    const q = searchOrang.trim().toLowerCase()
    if (!q) return mitraList
    return mitraList.filter(
      (m) =>
        m.nama.toLowerCase().includes(q) ||
        m.kecamatan.toLowerCase().includes(q) ||
        (m.pekerjaan || '').toLowerCase().includes(q)
    )
  }, [mitraList, searchOrang])

  const handlePilihPejabat = (p: PegawaiOption) => {
    setPejabatNama(p.nama)
    setPejabatNip(p.nipBaru || '')
    setPejabatJabatan(p.jabatan || '')
    setShowPejabatPicker(false)
    setSearchPejabat('')
  }

  const isOrangSelected = (id: string) =>
    daftarOrang.some((item) => item.id === id)

  const togglePegawai = (p: PegawaiOption) => {
    setDaftarOrang((prev) => {
      const exists = prev.some((item) => item.id === p.id)
      if (exists) return prev.filter((item) => item.id !== p.id)
      return [
        ...prev,
        {
          id: p.id,
          nama: p.nama,
          nip: p.nipBaru || '-',
          pangkatGolongan:
            p.pangkat && p.golongan
              ? `${p.pangkat} / ${p.golongan}`
              : p.pangkat || p.golongan || '-',
          jabatan: p.jabatan || '-',
        },
      ]
    })
  }

  const toggleMitra = (m: MitraOption) => {
    setDaftarOrang((prev) => {
      const exists = prev.some((item) => item.id === m.id)
      if (exists) return prev.filter((item) => item.id !== m.id)
      return [
        ...prev,
        {
          id: m.id,
          nama: m.nama,
          nip: '-',
          pangkatGolongan: '-',
          jabatan: m.pekerjaan || `Mitra Statistik BPS (${m.kecamatan})`,
        },
      ]
    })
  }

  const handleHapusOrang = (id: string) => {
    setDaftarOrang((prev) => prev.filter((item) => item.id !== id))
  }

  const validateStep = (targetStep: number) => {
    setStepError(null)
    if (targetStep === 1) {
      if (!nomorSurat.trim() || !tempatSurat.trim() || !tanggalSurat.trim()) {
        setStepError('Lengkapi Nomor Surat, Tempat Ditetapkan, dan Tanggal Surat.')
        return false
      }
    }
    if (targetStep === 2) {
      if (jenis === 'SESEORANG' && daftarOrang.length === 0) {
        setStepError('Pilih minimal 1 orang dari Pegawai Organik atau Mitra.')
        return false
      }
      if (
        jenis === 'PERISTIWA' &&
        (!hariPeristiwa.trim() || !tanggalPeristiwa.trim())
      ) {
        setStepError('Lengkapi Hari dan Tanggal Kejadian.')
        return false
      }
      if (!isiKeterangan.trim()) {
        setStepError('Isi / Maksud dan Tujuan Keterangan wajib diisi.')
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
    if (!pejabatNama.trim() || !pejabatNip.trim() || !pejabatJabatan.trim()) {
      setStepError('Lengkapi Nama, NIP, dan Jabatan penandatangan.')
      return
    }
    onSubmit({
      id: initialData?.id ?? crypto.randomUUID(),
      nomorSurat,
      jenis,
      pejabatNama,
      pejabatNip,
      pejabatJabatan,
      daftarOrang: jenis === 'SESEORANG' ? daftarOrang : [],
      hariPeristiwa: jenis === 'PERISTIWA' ? hariPeristiwa : undefined,
      tanggalPeristiwa: jenis === 'PERISTIWA' ? tanggalPeristiwa : undefined,
      isiKeterangan,
      tempatSurat,
      tanggalSurat,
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
                {isEdit ? 'Edit Surat Keterangan' : 'Buat Surat Keterangan'}
              </DialogTitle>
              <DialogDescription>
                {isEdit
                  ? 'Perbarui informasi surat keterangan sesuai Peraturan BPS Nomor 1 Tahun 2023.'
                  : 'Lengkapi informasi surat dan tentukan pihak atau peristiwa yang diterangkan.'}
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
                    Susun nomor surat berdasarkan pedoman klasifikasi arsip BPS.
                  </p>
                </div>

                {/* Generator Nomor Surat */}
                <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="nomorUrut">Nomor Urut</Label>
                      <Input
                        id="nomorUrut"
                        placeholder="012"
                        className="bg-background"
                        value={nomorUrut}
                        onChange={(e) => setNomorUrut(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="kodeSatker">Kode Satker</Label>
                      <Input
                        id="kodeSatker"
                        placeholder="32180"
                        className="bg-background"
                        value={kodeSatker}
                        onChange={(e) => setKodeSatker(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>Kode Klasifikasi Arsip</Label>
                      <Select
                        value={kodeUtama}
                        onValueChange={(val) => {
                          setKodeUtama(val ?? "")
                          setSubkode("")
                        }}
                      >
                        <SelectTrigger className="w-full bg-background">
                          <SelectValue placeholder="Pilih kode utama (mis. KP, KU, PS)..." />
                        </SelectTrigger>
                        <SelectContent className="max-h-64">
                          {daftarKlasifikasi.map((item) => (
                            <SelectItem key={item.kode} value={item.kode}>
                              {item.kode} — {item.nama}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label>Sub Kode Klasifikasi</Label>
                      <Select
                        value={subkode}
                        onValueChange={(val) => setSubkode(val ?? "")}
                        disabled={!selectedKodeObj}
                      >
                        <SelectTrigger className="w-full bg-background">
                          <SelectValue
                            placeholder={
                              selectedKodeObj
                                ? "Pilih sub kode..."
                                : "Pilih kode utama dulu"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent className="max-h-64">
                          {selectedKodeObj?.subkode.map((sub) => (
                            <SelectItem key={sub.kode} value={sub.kode}>
                              {sub.kode_lengkap || `${kodeUtama}.${sub.kode}`} —{" "}
                              {sub.uraian}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="nomorSurat">
                      Nomor Surat Lengkap (Hasil Otomatis / Edit Manual){" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="nomorSurat"
                      className="bg-background font-mono font-medium"
                      placeholder="Contoh: 012/32180/KP.311/12/2026"
                      value={nomorSurat}
                      onChange={(e) => setNomorSurat(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label>
                      Jenis Surat Keterangan{' '}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={jenis}
                      onValueChange={(val) => {
                        if (val) setJenis(val as JenisSuratKeterangan)
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Pilih jenis" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SESEORANG">
                          Tentang Seseorang
                        </SelectItem>
                        <SelectItem value="PERISTIWA">
                          Tentang Hal / Peristiwa
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tempatSurat">
                      Tempat Ditetapkan{' '}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="tempatSurat"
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
              <>
                {jenis === 'SESEORANG' ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold">
                          Daftar Yang Diterangkan
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Pilih orang melalui tab Pegawai Organik atau Mitra.
                        </p>
                      </div>
                      <Badge variant="secondary">
                        {daftarOrang.length} dipilih
                      </Badge>
                    </div>

                    <div className="flex border-b">
                      <button
                        type="button"
                        onClick={() => {
                          setTabOrang('PEGAWAI')
                          setSearchOrang('')
                        }}
                        className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                          tabOrang === 'PEGAWAI'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        Pegawai Organik
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTabOrang('MITRA')
                          setSearchOrang('')
                        }}
                        className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                          tabOrang === 'MITRA'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        Mitra
                      </button>
                    </div>

                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder={
                          tabOrang === 'PEGAWAI'
                            ? 'Cari nama atau NIP pegawai...'
                            : 'Cari nama atau kecamatan mitra...'
                        }
                        className="pl-9"
                        value={searchOrang}
                        onChange={(e) => setSearchOrang(e.target.value)}
                      />
                    </div>

                    <div className="max-h-52 overflow-y-auto divide-y rounded-lg border">
                      {loadingMaster ? (
                        <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Memuat data...
                        </div>
                      ) : tabOrang === 'PEGAWAI' ? (
                        filteredPegawai.length === 0 ? (
                          <div className="py-8 text-center text-xs text-muted-foreground">
                            Tidak ada data pegawai yang cocok.
                          </div>
                        ) : (
                          filteredPegawai.map((p) => {
                            const checked = isOrangSelected(p.id)
                            return (
                              <label
                                key={p.id}
                                className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted/50 ${
                                  checked ? 'bg-muted/60' : ''
                                }`}
                              >
                                <Checkbox
                                  checked={checked}
                                  onCheckedChange={() => togglePegawai(p)}
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm font-medium truncate">
                                    {p.nama}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {p.nipBaru} • {p.jabatan}
                                  </div>
                                </div>
                              </label>
                            )
                          })
                        )
                      ) : filteredMitra.length === 0 ? (
                        <div className="py-8 text-center text-xs text-muted-foreground">
                          Tidak ada data mitra yang cocok.
                        </div>
                      ) : (
                        filteredMitra.map((m) => {
                          const checked = isOrangSelected(m.id)
                          return (
                            <label
                              key={m.id}
                              className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted/50 ${
                                checked ? 'bg-muted/60' : ''
                              }`}
                            >
                              <Checkbox
                                checked={checked}
                                onCheckedChange={() => toggleMitra(m)}
                              />
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium truncate">
                                  {m.nama}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {m.kecamatan}
                                  {m.pekerjaan ? ` • ${m.pekerjaan}` : ''}
                                </div>
                              </div>
                            </label>
                          )
                        })
                      )}
                    </div>

                    {daftarOrang.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-medium text-muted-foreground">
                          Terpilih ({daftarOrang.length})
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {daftarOrang.map((orang) => (
                            <div
                              key={orang.id}
                              className="flex items-center gap-1.5 rounded-md border bg-muted/40 px-2.5 py-1 text-xs"
                            >
                              <span className="font-medium">{orang.nama}</span>
                              <button
                                type="button"
                                onClick={() => handleHapusOrang(orang.id)}
                                className="text-muted-foreground hover:text-destructive"
                                title="Hapus"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold">
                        Keterangan Hal / Peristiwa
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Masukkan waktu kejadian atau pelaksanaan kegiatan.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="hariPeristiwa">
                          Hari <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="hariPeristiwa"
                          placeholder="Senin"
                          value={hariPeristiwa}
                          onChange={(e) => setHariPeristiwa(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="tanggalPeristiwa">
                          Tanggal Kejadian{' '}
                          <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="tanggalPeristiwa"
                          type="date"
                          value={tanggalPeristiwa}
                          onChange={(e) => setTanggalPeristiwa(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-2">
                  <Label htmlFor="isiKeterangan">
                    Isi / Maksud dan Tujuan Keterangan{' '}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="isiKeterangan"
                    rows={4}
                    placeholder="Tuliskan keterangan, maksud, dan tujuan diterbitkannya surat keterangan ini..."
                    value={isiKeterangan}
                    onChange={(e) => setIsiKeterangan(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">Penandatangan</h3>
                    <p className="text-xs text-muted-foreground">
                      Pilih pejabat penandatangan dari data pegawai atau isi
                      manual.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPejabatPicker((prev) => !prev)}
                  >
                    <UserCheck className="mr-1.5 h-4 w-4" />
                    {showPejabatPicker
                      ? 'Tutup Daftar'
                      : pejabatNama
                        ? 'Ganti Pejabat'
                        : 'Pilih dari Data Pegawai'}
                  </Button>
                </div>

                {showPejabatPicker && (
                  <div className="space-y-2 rounded-lg border bg-muted/20 p-3">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Cari nama atau NIP pejabat..."
                        className="pl-9 bg-background"
                        value={searchPejabat}
                        onChange={(e) => setSearchPejabat(e.target.value)}
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto divide-y rounded-md border bg-background">
                      {loadingMaster ? (
                        <div className="flex items-center justify-center py-6 text-xs text-muted-foreground">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Memuat data pegawai...
                        </div>
                      ) : filteredPejabat.length === 0 ? (
                        <div className="py-6 text-center text-xs text-muted-foreground">
                          Pegawai tidak ditemukan.
                        </div>
                      ) : (
                        filteredPejabat.map((p) => {
                          const active =
                            pejabatNip === p.nipBaru && p.nipBaru !== ''
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => handlePilihPejabat(p)}
                              className="flex w-full items-center justify-between px-3 py-2 text-left transition-colors hover:bg-muted/60"
                            >
                              <div>
                                <div className="text-sm font-medium">
                                  {p.nama}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {p.nipBaru} • {p.jabatan}
                                </div>
                              </div>
                              {active && (
                                <Check className="h-4 w-4 shrink-0 text-primary" />
                              )}
                            </button>
                          )
                        })
                      )}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="pejabatNama">
                      Nama Pejabat <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="pejabatNama"
                      placeholder="Dr. Hendra Kurniawan, S.Si., M.Stat."
                      value={pejabatNama}
                      onChange={(e) => setPejabatNama(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pejabatNip">
                      NIP Pejabat <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="pejabatNip"
                      placeholder="197805152000121002"
                      value={pejabatNip}
                      onChange={(e) => setPejabatNip(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="pejabatJabatan">
                      Jabatan <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="pejabatJabatan"
                      placeholder="Kepala Badan Pusat Statistik Kabupaten Pangandaran"
                      value={pejabatJabatan}
                      onChange={(e) => setPejabatJabatan(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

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
