'use client'

import { useEffect, useState } from 'react'
import {
  useFieldArray,
  useForm,
  useWatch,
} from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  MapPin,
  Plus,
  Save,
  Trash2,
  Users,
  UserRound,
  LoaderCircle,
} from 'lucide-react'
import type { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { suratTugasSchema } from '../schemas/surat-tugas.schema'
import type { SuratTugasFormValues } from '../schemas/surat-tugas.schema'
import type {
  SuratTugas,
  PegawaiSuratTugasOption,
  MitraSuratTugasOption,
} from '../services/surat-tugas.service'
import {
  searchPegawaiSuratTugas,
  searchMitraSuratTugas,
} from '../services/surat-tugas.service'

type FormInput = z.input<typeof suratTugasSchema>

type PenandatanganOption = {
  id: string
  nama: string
  nipBaru: string
  jabatan: string
}

type SuratTugasFormProps = {
  defaultValues?: FormInput
  existingParticipants?: SuratTugas['peserta']
  submitting?: boolean
  onSubmit: (values: SuratTugasFormValues) => Promise<void> | void
  onCancel: () => void
}



const STEPS = [
  {
    title: 'Informasi Surat',
    description: 'Nomor, tanggal, dan dasar penerbitan surat.',
    icon: FileText,
  },
  {
    title: 'Detail Penugasan',
    description: 'Tujuan, waktu, dan lokasi pelaksanaan.',
    icon: MapPin,
  },
  {
    title: 'Daftar Peserta',
    description: 'Pilih pegawai organik dan mitra yang ditugaskan.',
    icon: Users,
  },
  {
    title: 'Penandatangan',
    description: 'Tentukan pejabat yang menandatangani surat.',
    icon: UserRound,
  },
]

const KECAMATAN_PANGANDARAN = [
  'Cimerak',
  'Cijulang',
  'Cigugur',
  'Langkaplancar',
  'Parigi',
  'Sidamulih',
  'Pangandaran',
  'Kalipucang',
  'Padaherang',
  'Mangunjaya',
]

type PendingParticipant =
  | {
    jenisPeserta: 'PEGAWAI'
    id: string
    nama: string
    nipBaru: string
  }
  | {
    jenisPeserta: 'MITRA'
    id: string
    nama: string
    kecamatan: string | null
  }

const normalizeKecamatan = (value?: string | null) => {
  return KECAMATAN_PANGANDARAN.find(
    (item) => item.toLowerCase() === value?.trim().toLowerCase(),
  ) ?? ''
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string
  required?: boolean
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className='space-y-1.5'>
      <Label>
        {label}
        {required && <span className='text-destructive'> *</span>}
      </Label>
      {children}
      {error && <p className='text-xs text-destructive'>{error}</p>}
    </div>
  )
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className='space-y-4 rounded-xl border p-4 sm:p-5'>
      <div>
        <h3 className='text-sm font-semibold'>{title}</h3>
        <p className='mt-1 text-xs text-muted-foreground'>{description}</p>
      </div>
      {children}
    </section>
  )
}

const EMPTY_VALUES: FormInput = {
  nomorSurat: '',
  tanggalSurat: new Date().toISOString().slice(0, 10),
  menimbang: [''],
  mengingat: [''],
  tujuan: '',
  tanggalPelaksanaan: '',
  lokasiPelaksanaan: '',
  namaPenandatangan: '',
  jabatanPenandatangan: 'PLT Kepala BPS Kabupaten Pangandaran',
  peserta: [],
}

export function SuratTugasForm({
  defaultValues,
  existingParticipants,
  submitting = false,
  onSubmit,
  onCancel,
}: SuratTugasFormProps) {
  const [activeStep, setActiveStep] = useState(0)
  const [activeTab, setActiveTab] = useState<'PEGAWAI' | 'MITRA'>('PEGAWAI')
  const [pendingParticipant, setPendingParticipant] =
    useState<PendingParticipant | null>(null)

  const [pendingJabatan, setPendingJabatan] = useState('')
  const [pendingWilayahTugas, setPendingWilayahTugas] = useState('')
  const [search, setSearch] = useState('')
  const [participantNameCache, setParticipantNameCache] = useState<Record<string, string>>({})
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [pegawaiOptions, setPegawaiOptions] = useState<
    PegawaiSuratTugasOption[]
  >([])
  const [mitraOptions, setMitraOptions] = useState<MitraSuratTugasOption[]>([])
  const [loadingOptions, setLoadingOptions] = useState(false)
  const [optionError, setOptionError] = useState<string | null>(null)
  const [penandatanganOptions, setPenandatanganOptions] = useState<
    PenandatanganOption[]
  >([])
  const [loadingPenandatangan, setLoadingPenandatangan] = useState(false)
  const [penandatanganError, setPenandatanganError] = useState<string | null>(null)

  const {
    register,
    control,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormInput, unknown, SuratTugasFormValues>({
    resolver: zodResolver(suratTugasSchema),
    defaultValues: {
      ...EMPTY_VALUES,
      ...defaultValues,
      menimbang: defaultValues?.menimbang?.length
        ? defaultValues.menimbang
        : [''],
      mengingat: defaultValues?.mengingat?.length
        ? defaultValues.mengingat
        : [''],
      peserta: defaultValues?.peserta ?? [],
    },
  })

  const {
    fields: pesertaFields,
    append: appendPeserta,
    remove: removePeserta,
  } = useFieldArray({
    control,
    name: 'peserta',
  })

  const menimbang = useWatch({
    control,
    name: 'menimbang',
  }) ?? ['']

  const mengingat = useWatch({
    control,
    name: 'mengingat',
  }) ?? ['']

  const namaPenandatangan = useWatch({
    control,
    name: 'namaPenandatangan',
  }) ?? ''

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [search])

  useEffect(() => {
    let cancelled = false

    const loadOptions = async () => {
      setLoadingOptions(true)
      setOptionError(null)

      try {
        if (activeTab === 'PEGAWAI') {
          const result = await searchPegawaiSuratTugas({
            search: debouncedSearch,
            page: 1,
            limit: 100,
          })

          if (!cancelled) {
            setPegawaiOptions(result.data)
          }
        } else {
          const result = await searchMitraSuratTugas({
            search: debouncedSearch,
            page: 1,
            limit: 100,
          })

          if (!cancelled) {
            setMitraOptions(result.data)
          }
        }
      } catch (error) {
        if (!cancelled) {
          setOptionError(
            error instanceof Error ? error.message : 'Gagal memuat peserta',
          )
        }
      } finally {
        if (!cancelled) {
          setLoadingOptions(false)
        }
      }
    }

    if (activeStep === 2) {
      void loadOptions()
    }

    return () => {
      cancelled = true
    }
  }, [activeStep, activeTab, debouncedSearch])

  useEffect(() => {
    if (activeStep !== 3) return

    let cancelled = false

    const loadPenandatangan = async () => {
      setLoadingPenandatangan(true)
      setPenandatanganError(null)

      try {
        const response = await fetch('/api/pegawai?aktif=true&limit=100')
        const result = await response.json() as {
          success: boolean
          message: string
          data: PenandatanganOption[]
        }

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Gagal memuat data pegawai')
        }

        if (!cancelled) {
          setPenandatanganOptions(result.data)
        }
      } catch (error) {
        if (!cancelled) {
          setPenandatanganError(
            error instanceof Error ? error.message : 'Gagal memuat data pegawai',
          )
        }
      } finally {
        if (!cancelled) {
          setLoadingPenandatangan(false)
        }
      }
    }

    void loadPenandatangan()

    return () => {
      cancelled = true
    }
  }, [activeStep])

  const selectedPegawaiIds = pesertaFields
    .filter((item) => item.jenisPeserta === 'PEGAWAI')
    .map((item) => item.pegawaiId)

  const selectedMitraIds = pesertaFields
    .filter((item) => item.jenisPeserta === 'MITRA')
    .map((item) => item.mitraId)

  const updatePoint = (
    field: 'menimbang' | 'mengingat',
    index: number,
    value: string,
  ) => {
    const currentValues = field === 'menimbang' ? menimbang : mengingat
    const nextValues = [...currentValues]
    nextValues[index] = value

    setValue(field, nextValues, {
      shouldDirty: true,
      shouldValidate: true,
    })
  }

  const addPoint = (field: 'menimbang' | 'mengingat') => {
    const currentValues = field === 'menimbang' ? menimbang : mengingat

    setValue(field, [...currentValues, ''], {
      shouldDirty: true,
    })
  }

  const removePoint = (
    field: 'menimbang' | 'mengingat',
    index: number,
  ) => {
    const currentValues = field === 'menimbang' ? menimbang : mengingat

    if (currentValues.length <= 1) return

    setValue(
      field,
      currentValues.filter((_, currentIndex) => currentIndex !== index),
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    )
  }

  const togglePegawai = (item: PegawaiSuratTugasOption) => {
    if (selectedPegawaiIds.includes(item.id)) return

    if (
      pendingParticipant?.jenisPeserta === 'PEGAWAI' &&
      pendingParticipant.id === item.id
    ) {
      setPendingParticipant(null)
      setPendingJabatan('')
      setPendingWilayahTugas('')
      return
    }

    setPendingParticipant({
      jenisPeserta: 'PEGAWAI',
      id: item.id,
      nama: item.nama,
      nipBaru: item.nipBaru,
    })

    setPendingJabatan('')
    setPendingWilayahTugas('')
  }

  const toggleMitra = (item: MitraSuratTugasOption) => {
    if (selectedMitraIds.includes(item.id)) return

    if (
      pendingParticipant?.jenisPeserta === 'MITRA' &&
      pendingParticipant.id === item.id
    ) {
      setPendingParticipant(null)
      setPendingJabatan('')
      setPendingWilayahTugas('')
      return
    }

    setPendingParticipant({
      jenisPeserta: 'MITRA',
      id: item.id,
      nama: item.nama,
      kecamatan: item.kecamatan,
    })

    setPendingJabatan('')
    setPendingWilayahTugas(normalizeKecamatan(item.kecamatan))
  }

  const handleAddParticipant = () => {
    if (!pendingParticipant || !pendingJabatan || !pendingWilayahTugas) {
      return
    }

    const isPegawai = pendingParticipant.jenisPeserta === 'PEGAWAI'

    appendPeserta({
      jenisPeserta: pendingParticipant.jenisPeserta,
      pegawaiId: isPegawai ? pendingParticipant.id : null,
      mitraId: isPegawai ? null : pendingParticipant.id,
      jabatan: pendingJabatan,
      wilayahTugas: pendingWilayahTugas,
    })

    const cacheKey = `${pendingParticipant.jenisPeserta}:${pendingParticipant.id}`

    setParticipantNameCache((current) => ({
      ...current,
      [cacheKey]: isPegawai
        ? `${pendingParticipant.nama} - ${pendingParticipant.nipBaru}`
        : `${pendingParticipant.nama} - ${pendingParticipant.kecamatan ?? 'Kecamatan tidak tersedia'}`,
    }))

    setPendingParticipant(null)
    setPendingJabatan('')
    setPendingWilayahTugas('')
  }


  const getParticipantName = (
    participant: (typeof pesertaFields)[number],
  ) => {
    const existing = existingParticipants?.find((item) =>
      participant.jenisPeserta === 'PEGAWAI'
        ? item.pegawaiId === participant.pegawaiId
        : item.mitraId === participant.mitraId,
    )

    if (existing) {
      if (participant.jenisPeserta === 'MITRA') {
        return `${existing.nama} - ${existing.asalKecamatan ?? 'Kecamatan tidak tersedia'}`
      }

      return existing.nama
    }

    const cacheKey = `${participant.jenisPeserta}:${participant.jenisPeserta === 'PEGAWAI' ? participant.pegawaiId : participant.mitraId}`
    const cachedName = participantNameCache[cacheKey]

    if (cachedName) {
      return cachedName
    }

    if (participant.jenisPeserta === 'PEGAWAI') {
      const option = pegawaiOptions.find(
        (item) => item.id === participant.pegawaiId,
      )

      return option
        ? `${option.nama} - ${option.nipBaru}`
        : 'Pegawai terpilih'
    }

    const option = mitraOptions.find(
      (item) => item.id === participant.mitraId,
    )

    return option
      ? `${option.nama} - ${option.kecamatan ?? 'Kecamatan tidak tersedia'}`
      : 'Mitra terpilih'
  }

  const stepFields = [
    ['nomorSurat', 'tanggalSurat', 'menimbang', 'mengingat'],
    ['tujuan', 'tanggalPelaksanaan', 'lokasiPelaksanaan'],
    ['peserta'],
    ['namaPenandatangan', 'jabatanPenandatangan'],
  ] as const

  const goNext = async () => {
    const isValid = await trigger(stepFields[activeStep] as never)

    if (isValid) {
      setActiveStep((current) => Math.min(current + 1, STEPS.length - 1))
    }
  }

  const goBack = () => {
    setActiveStep((current) => Math.max(current - 1, 0))
  }

  const currentStep = STEPS[activeStep]
  const StepIcon = currentStep.icon

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-5'>
      <fieldset disabled={submitting} className='space-y-5'>
        <div className='space-y-4'>
          <div className='flex items-center justify-between gap-3'>
            <div className='flex items-center gap-3'>
              <div className='flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary'>
                <StepIcon className='size-5' />
              </div>
              <div>
                <p className='text-sm font-semibold'>
                  Langkah {activeStep + 1} dari {STEPS.length}
                </p>
                <p className='text-xs text-muted-foreground'>
                  {currentStep.description}
                </p>
              </div>
            </div>
            <span className='text-xs font-medium text-muted-foreground'>
              {Math.round(((activeStep + 1) / STEPS.length) * 100)}%
            </span>
          </div>

          <div className='flex gap-1.5'>
            {STEPS.map((step, index) => (
              <div
                key={step.title}
                className={`h-1.5 flex-1 rounded-full ${index <= activeStep ? 'bg-primary' : 'bg-muted'
                  }`}
              />
            ))}
          </div>

          <div className='grid grid-cols-4 gap-2'>
            {STEPS.map((step, index) => {
              const Icon = step.icon

              return (
                <div
                  key={step.title}
                  className={`flex flex-col items-center gap-1 text-center ${index === activeStep
                    ? 'text-primary'
                    : 'text-muted-foreground'
                    }`}
                >
                  <Icon className='size-4' />
                  <span className='text-[10px] leading-tight sm:text-xs'>
                    {step.title}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {activeStep === 0 && (
          <FormSection
            title='Informasi Surat'
            description='Identitas dan dasar penerbitan surat tugas.'
          >
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field
                label='Nomor Surat'
                required
                error={errors.nomorSurat?.message}
              >
                <Input
                  {...register('nomorSurat')}
                  placeholder='Contoh: 123/32xx/KP.100/2026'
                />
              </Field>

              <Field
                label='Tanggal Surat'
                required
                error={errors.tanggalSurat?.message}
              >
                <Input
                  {...register('tanggalSurat')}
                  type='date'
                />
              </Field>

              <div className='sm:col-span-2'>
                <Field
                  label='Menimbang'
                  required
                  error={errors.menimbang?.message}
                >
                  <div className='space-y-2'>
                    {menimbang.map((value, index) => (
                      <div key={index} className='flex items-start gap-2'>
                        <span className='flex size-10 shrink-0 items-center justify-center rounded-md border bg-muted text-sm font-medium'>
                          {String.fromCharCode(97 + index)}.
                        </span>
                        <Textarea
                          value={value}
                          onChange={(event) =>
                            updatePoint('menimbang', index, event.target.value)
                          }
                          className='min-h-24 resize-y'
                          placeholder='Dasar pertimbangan penerbitan surat...'
                        />
                        <Button
                          type='button'
                          variant='outline'
                          size='icon'
                          disabled={menimbang.length === 1}
                          onClick={() => removePoint('menimbang', index)}
                        >
                          <Trash2 className='size-4' />
                        </Button>
                      </div>
                    ))}

                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={() => addPoint('menimbang')}
                    >
                      <Plus className='mr-2 size-4' />
                      Tambah Poin
                    </Button>
                  </div>
                </Field>
              </div>

              <div className='sm:col-span-2'>
                <Field
                  label='Mengingat'
                  required
                  error={errors.mengingat?.message}
                >
                  <div className='space-y-2'>
                    {mengingat.map((value, index) => (
                      <div key={index} className='flex items-start gap-2'>
                        <span className='flex size-10 shrink-0 items-center justify-center rounded-md border bg-muted text-sm font-medium'>
                          {String.fromCharCode(97 + index)}.
                        </span>
                        <Textarea
                          value={value}
                          onChange={(event) =>
                            updatePoint('mengingat', index, event.target.value)
                          }
                          className='min-h-24 resize-y'
                          placeholder='Dasar hukum atau peraturan yang menjadi acuan...'
                        />
                        <Button
                          type='button'
                          variant='outline'
                          size='icon'
                          disabled={mengingat.length === 1}
                          onClick={() => removePoint('mengingat', index)}
                        >
                          <Trash2 className='size-4' />
                        </Button>
                      </div>
                    ))}

                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={() => addPoint('mengingat')}
                    >
                      <Plus className='mr-2 size-4' />
                      Tambah Poin
                    </Button>
                  </div>
                </Field>
              </div>
            </div>
          </FormSection>
        )}

        {activeStep === 1 && (
          <FormSection
            title='Detail Penugasan'
            description='Informasi pekerjaan, waktu, dan lokasi pelaksanaan.'
          >
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field
                label='Tujuan Penugasan'
                required
                error={errors.tujuan?.message}
              >
                <Textarea
                  {...register('tujuan')}
                  className='min-h-24 resize-y'
                  placeholder='Uraikan tugas yang diberikan...'
                />
              </Field>

              <Field
                label='Lokasi Pelaksanaan'
                error={errors.lokasiPelaksanaan?.message}
              >
                <p className='mb-1 text-xs text-muted-foreground'>
                  Opsional
                </p>
                <Textarea
                  {...register('lokasiPelaksanaan')}
                  className='min-h-24 resize-y'
                  placeholder='Contoh: Aula Kantor BPS Kabupaten Pangandaran'
                />
              </Field>

              <Field
                label='Tanggal Pelaksanaan'
                required
                error={errors.tanggalPelaksanaan?.message}
              >
                <Input
                  {...register('tanggalPelaksanaan')}
                  type='date'
                />
              </Field>
            </div>
          </FormSection>
        )}

        {activeStep === 2 && (
          <FormSection
            title='Daftar Peserta'
            description='Pilih peserta melalui tab Pegawai Organik atau Mitra.'
          >
            <div className='flex gap-2 border-b'>
              <button
                type='button'
                onClick={() => {
                  setActiveTab('PEGAWAI')
                  setSearch('')
                }}
                className={`border-b-2 px-4 py-3 text-sm font-medium ${activeTab === 'PEGAWAI'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground'
                  }`}
              >
                Pegawai Organik
              </button>

              <button
                type='button'
                onClick={() => {
                  setActiveTab('MITRA')
                  setSearch('')
                }}
                className={`border-b-2 px-4 py-3 text-sm font-medium ${activeTab === 'MITRA'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground'
                  }`}
              >
                Mitra
              </button>
            </div>

            <Field label='Cari Peserta'>
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={
                  activeTab === 'PEGAWAI'
                    ? 'Cari nama atau NIP pegawai...'
                    : 'Cari nama atau identitas mitra...'
                }
              />
            </Field>

            <div className='max-h-64 space-y-1 overflow-y-auto rounded-lg border p-2'>
              {loadingOptions && (
                <div className='flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground'>
                  <LoaderCircle className='size-4 animate-spin' />
                  Memuat data peserta...
                </div>
              )}

              {!loadingOptions &&
                activeTab === 'PEGAWAI' &&
                pegawaiOptions.map((item) => (
                  <label
                    key={item.id}
                    className='flex cursor-pointer items-center gap-3 rounded-md p-3 hover:bg-muted'
                  >
                    <input
                      type='checkbox'
                      checked={
                        selectedPegawaiIds.includes(item.id) ||
                        (
                          pendingParticipant?.jenisPeserta === 'PEGAWAI' &&
                          pendingParticipant.id === item.id
                        )
                      }
                      disabled={selectedPegawaiIds.includes(item.id)}
                      onChange={() => togglePegawai(item)}
                      className='size-4 accent-primary'
                    />
                    <span className='min-w-0 flex-1'>
                      <span className='block text-sm font-medium'>
                        {item.nama}
                      </span>
                      <span className='block text-xs text-muted-foreground'>
                        {item.nipBaru}
                      </span>
                    </span>
                  </label>
                ))}

              {!loadingOptions &&
                activeTab === 'MITRA' &&
                mitraOptions.map((item) => (
                  <label
                    key={item.id}
                    className='flex cursor-pointer items-center gap-3 rounded-md p-3 hover:bg-muted'
                  >
                    <input
                      type='checkbox'
                      checked={selectedMitraIds.includes(item.id)}
                      onChange={() => toggleMitra(item)}
                      className='size-4 accent-primary'
                    />
                    <span className='min-w-0 flex-1'>
                      <span className='block text-sm font-medium'>
                        {item.nama}
                      </span>
                      <span className='block text-xs text-muted-foreground'>
                        {item.kecamatan}
                      </span>
                    </span>
                  </label>
                ))}

              {!loadingOptions &&
                ((activeTab === 'PEGAWAI' && pegawaiOptions.length === 0) ||
                  (activeTab === 'MITRA' && mitraOptions.length === 0)) && (
                  <p className='py-8 text-center text-sm text-muted-foreground'>
                    Peserta tidak ditemukan.
                  </p>
                )}
            </div>

            {optionError && (
              <p role='alert' className='text-xs text-destructive'>
                {optionError}
              </p>
            )}

            {pendingParticipant && (
              <div className='space-y-4 rounded-lg border border-primary/30 bg-muted/30 p-4'>
                <div>
                  <h4 className='text-sm font-semibold'>Detail Peserta</h4>
                  <p className='mt-1 text-xs text-muted-foreground'>
                    Lengkapi jabatan dan kecamatan wilayah tugas sebelum menambahkan peserta.
                  </p>
                </div>

                <div className='space-y-1.5'>
                  <Label>Nama Peserta</Label>
                  <p className='text-sm font-medium'>
                    {pendingParticipant.nama}
                  </p>
                </div>

                <Field label='Jabatan Penugasan' required>
                  <Select
                    value={pendingJabatan}
                    onValueChange={(value) => setPendingJabatan(value ?? '')}
                  >
                    <SelectTrigger className='w-full'>
                      <SelectValue placeholder='Pilih jabatan' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='PML'>PML</SelectItem>
                      <SelectItem value='PPL'>PPL</SelectItem>
                      <SelectItem value='Pengolahan'>Pengolahan</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <Field label='Kecamatan Wilayah Tugas' required>
                  <Select
                    value={pendingWilayahTugas}
                    onValueChange={(value) => setPendingWilayahTugas(value ?? '')}
                  >
                    <SelectTrigger className='w-full'>
                      <SelectValue placeholder='Pilih kecamatan' />
                    </SelectTrigger>
                    <SelectContent>
                      {KECAMATAN_PANGANDARAN.map((kecamatan) => (
                        <SelectItem key={kecamatan} value={kecamatan}>
                          {kecamatan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Button
                  type='button'
                  onClick={handleAddParticipant}
                  disabled={!pendingJabatan || !pendingWilayahTugas}
                >
                  <Plus className='mr-2 size-4' />
                  Tambah Peserta
                </Button>
              </div>
            )}

            <div className='space-y-3'>
              <div className='flex items-center justify-between'>
                <h4 className='text-sm font-semibold'>Peserta Terpilih</h4>
                <span className='rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary'>
                  {pesertaFields.length} peserta
                </span>
              </div>

              {pesertaFields.length === 0 ? (
                <p className='rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground'>
                  Belum ada peserta yang dipilih.
                </p>
              ) : (
                <div className='space-y-2'>
                  {pesertaFields.map((participant, index) => (
                    <div
                      key={participant.id}
                      className='space-y-2 rounded-lg border p-3'
                    >
                      <div className='flex items-start justify-between gap-3'>
                        <div className='min-w-0'>
                          <p className='text-sm font-medium'>
                            {getParticipantName(participant)}
                          </p>
                          <p className='text-xs text-muted-foreground'>
                            {participant.jenisPeserta === 'PEGAWAI'
                              ? 'Pegawai Organik'
                              : 'Mitra'}
                          </p>
                        </div>
                        <Button
                          type='button'
                          variant='ghost'
                          size='icon'
                          className='size-8 shrink-0 text-destructive'
                          onClick={() => removePeserta(index)}
                          aria-label='Hapus peserta'
                        >
                          <Trash2 className='size-4' />
                        </Button>
                      </div>

                      {errors.peserta?.[index]?.jabatan?.message && (
                        <p className='text-xs text-destructive'>
                          {errors.peserta[index]?.jabatan?.message}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {errors.peserta?.root?.message && (
                <p className='text-xs text-destructive'>
                  {errors.peserta.root.message}
                </p>
              )}
            </div>
          </FormSection>
        )}

        {activeStep === 3 && (
          <FormSection
            title='Penandatangan'
            description='Pejabat yang akan menandatangani surat tugas.'
          >
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field
                label='Nama Penandatangan'
                required
                error={errors.namaPenandatangan?.message}
              >
                <Select
                  value={namaPenandatangan}
                  onValueChange={(value) => {
                    setValue('namaPenandatangan', value ?? '', {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }}
                  disabled={loadingPenandatangan}
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue
                      placeholder={
                        loadingPenandatangan ? 'Memuat pegawai...' : 'Pilih pegawai'
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {penandatanganOptions.map((item) => (
                      <SelectItem key={item.id} value={item.nama}>
                        {item.nama} - {item.nipBaru}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {penandatanganError && (
                  <p className='text-xs text-destructive'>
                    {penandatanganError}
                  </p>
                )}
              </Field>

              <Field
                label='Jabatan Penandatangan'
                required
                error={errors.jabatanPenandatangan?.message}
              >
                <Input
                  {...register('jabatanPenandatangan')}
                />
              </Field>
            </div>
          </FormSection>
        )}
      </fieldset>

      <div className='sticky bottom-0 flex flex-col-reverse gap-2 border-t bg-background/95 py-3 sm:flex-row sm:items-center sm:justify-between'>
        <Button
          type='button'
          variant='outline'
          onClick={activeStep === 0 ? onCancel : goBack}
          disabled={submitting}
        >
          {activeStep === 0 ? (
            'Batal'
          ) : (
            <>
              <ArrowLeft className='mr-2 size-4' />
              Kembali
            </>
          )}
        </Button>

        {activeStep < STEPS.length - 1 ? (
          <Button
            type='button'
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void goNext()
            }}
            disabled={submitting}
          >
            Lanjut
            <ArrowRight className='ml-2 size-4' />
          </Button>
        ) : (
          <Button
            type='submit'
            disabled={submitting || !isDirty}
          >
            {submitting ? (
              <LoaderCircle className='mr-2 size-4 animate-spin' />
            ) : (
              <Save className='mr-2 size-4' />
            )}
            {submitting ? 'Menyimpan...' : 'Simpan Surat Tugas'}
          </Button>
        )}
      </div>
    </form>
  )
}
