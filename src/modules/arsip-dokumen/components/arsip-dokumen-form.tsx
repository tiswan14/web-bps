import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export type ArsipDokumenFormValues = {
  sumber: 'MODUL_SIMARLIN' | 'UNGGAH_MANUAL'
  sumberModul?: string // Menandakan modul sumber: 'SURAT_TUGAS', 'SURAT_PERNYATAAN', dll.
  sumberDokumenId: string
  jenisDokumenId: string
  nomorDokumen: string
  judul: string
  tanggalDokumen: string
  metodeTandaTangan: 'MANUAL' | 'ELEKTRONIK' | 'TIDAK_DICANTUMKAN'
  keterangan: string
  file: File | null
}

type DokumenModulOption = {
  id: string
  nomorSurat: string
  tanggalSurat?: string
  tanggalPelaksanaan?: string
  tujuan?: string
  judul?: string
}

type JenisDokumenOption = {
  id: string
  kode: string
  nama: string
}

type ArsipDokumenFormProps = {
  mode: 'create' | 'edit'
  defaultValues?: ArsipDokumenFormValues
  submitting?: boolean
  onSubmit: (values: ArsipDokumenFormValues) => Promise<void> | void
  onCancel: () => void
}

const EMPTY_VALUES: ArsipDokumenFormValues = {
  sumber: 'MODUL_SIMARLIN',
  sumberModul: 'SURAT_TUGAS',
  sumberDokumenId: '',
  jenisDokumenId: '',
  nomorDokumen: '',
  judul: '',
  tanggalDokumen: '',
  metodeTandaTangan: 'TIDAK_DICANTUMKAN',
  keterangan: '',
  file: null,
}

const MAX_FILE_SIZE = 10 * 1024 * 1024
const ACCEPTED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

function toDateInput(value: string) {
  return value ? value.slice(0, 10) : ''
}

export function ArsipDokumenForm({
  mode,
  defaultValues,
  submitting = false,
  onSubmit,
  onCancel,
}: ArsipDokumenFormProps) {
  const [values, setValues] = useState<ArsipDokumenFormValues>(
    defaultValues ?? EMPTY_VALUES,
  )
  const [modulOptions, setModulOptions] = useState<DokumenModulOption[]>([])
  const [jenisDokumen, setJenisDokumen] = useState<JenisDokumenOption[]>([])
  const [loadingJenisDokumen, setLoadingJenisDokumen] = useState(false)
  const [jenisDokumenError, setJenisDokumenError] = useState<string | null>(null)
  const [loadingSources, setLoadingSources] = useState(false)
  const [sourceError, setSourceError] = useState<string | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)

  // Load daftar Jenis Dokumen master
  useEffect(() => {
    let cancelled = false

    async function loadJenisDokumen() {
      setLoadingJenisDokumen(true)
      setJenisDokumenError(null)

      try {
        const response = await fetch('/api/jenis-dokumen', {
          credentials: 'include',
        })
        const result = await response.json()

        if (!response.ok) {
          throw new Error(
            result?.error?.message ?? 'Gagal memuat jenis dokumen.',
          )
        }

        if (!cancelled) {
          setJenisDokumen(result.data ?? [])
        }
      } catch (error) {
        if (!cancelled) {
          setJenisDokumenError(
            error instanceof Error
              ? error.message
              : 'Gagal memuat jenis dokumen.',
          )
        }
      } finally {
        if (!cancelled) setLoadingJenisDokumen(false)
      }
    }

    loadJenisDokumen()

    return () => {
      cancelled = true
    }
  }, [])

  // Auto-set jenisDokumenId berdasarkan sumberModul yang dipilih
  useEffect(() => {
    if (mode !== 'create' || values.sumber !== 'MODUL_SIMARLIN') return

    let targetKode = 'ST' // Default Surat Tugas
    if (values.sumberModul === 'SURAT_PERNYATAAN') {
      targetKode = 'SURAT_PERNYATAAN'
    }

    const matchedType = jenisDokumen.find((item) => item.kode === targetKode)
    if (matchedType && values.jenisDokumenId !== matchedType.id) {
      updateValue('jenisDokumenId', matchedType.id)
    }
  }, [mode, values.sumber, values.sumberModul, jenisDokumen, values.jenisDokumenId])

  // Fetch data dokumen berdasarkan modul yang dipilih (Surat Tugas atau Surat Pernyataan)
  useEffect(() => {
    if (mode !== 'create' || values.sumber !== 'MODUL_SIMARLIN') return

    let cancelled = false
    const endpoint =
      values.sumberModul === 'SURAT_PERNYATAAN'
        ? '/api/surat-pernyataan?limit=100'
        : '/api/surat-tugas?status=DRAFT&limit=100'

    async function loadModulData() {
      setLoadingSources(true)
      setSourceError(null)
      setModulOptions([])

      try {
        const response = await fetch(endpoint, { credentials: 'include' })
        const result = await response.json()

        if (!response.ok) {
          throw new Error(
            result?.error?.message ?? 'Gagal memuat data modul.',
          )
        }

        if (!cancelled) {
          const rawData = result.data?.data ?? result.data ?? []
          setModulOptions(rawData)
        }
      } catch (error) {
        if (!cancelled) {
          setSourceError(
            error instanceof Error
              ? error.message
              : 'Gagal memuat data sumber.',
          )
        }
      } finally {
        if (!cancelled) setLoadingSources(false)
      }
    }

    loadModulData()

    return () => {
      cancelled = true
    }
  }, [mode, values.sumber, values.sumberModul])

  function updateValue<K extends keyof ArsipDokumenFormValues>(
    key: K,
    value: ArsipDokumenFormValues[K],
  ) {
    setValues((current) => ({
      ...current,
      [key]: value,
    }))
  }

  function handleSourceChange(sourceId: string) {
    const selected = modulOptions.find((item) => item.id === sourceId)

    setValues((current) => ({
      ...current,
      sumberDokumenId: sourceId,
      nomorDokumen: selected?.nomorSurat ?? '',
      judul: selected?.tujuan ?? selected?.judul ?? 'Surat Pernyataan',
      tanggalDokumen: selected
        ? toDateInput(selected.tanggalSurat ?? selected.tanggalPelaksanaan ?? '')
        : '',
    }))
  }

  function handleFileChange(file: File | null) {
    setFileError(null)

    if (!file) {
      updateValue('file', null)
      return
    }

    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      setFileError('Format file harus PDF, DOC, atau DOCX.')
      updateValue('file', null)
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setFileError('Ukuran file maksimal 10 MB.')
      updateValue('file', null)
      return
    }

    updateValue('file', file)
  }

  const isModuleSource =
    mode === 'create' && values.sumber === 'MODUL_SIMARLIN'
  const isManualSource =
    mode === 'create' && values.sumber === 'UNGGAH_MANUAL'

  return (
    <form
      className='space-y-5'
      onSubmit={(event) => {
        event.preventDefault()
        if (mode === 'create' && !values.file) {
          setFileError(
            isModuleSource
              ? 'File dokumen bertanda tangan wajib diunggah.'
              : 'File dokumen wajib diunggah.',
          )
          return
        }
        void onSubmit(values)
      }}
    >
      {mode === 'create' && (
        <div className='grid gap-4 sm:grid-cols-2'>
          <div className='space-y-2'>
            <Label htmlFor='sumber'>Sumber Dokumen</Label>
            <select
              id='sumber'
              value={values.sumber}
              disabled={submitting}
              onChange={(event) => {
                const sumber = event.target.value as ArsipDokumenFormValues['sumber']

                setValues((current) => ({
                  ...current,
                  sumber,
                  sumberModul: 'SURAT_TUGAS',
                  sumberDokumenId: '',
                  jenisDokumenId: '',
                  nomorDokumen: '',
                  judul: '',
                  tanggalDokumen: '',
                  file: null,
                }))
                setFileError(null)
              }}
              className='flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50'
            >
              <option value='MODUL_SIMARLIN'>Dari Modul SIMARLIN</option>
              <option value='UNGGAH_MANUAL'>Upload Manual</option>
            </select>
          </div>

          {values.sumber === 'MODUL_SIMARLIN' && (
            <div className='space-y-2'>
              <Label htmlFor='sumberModul'>Pilih Modul</Label>
              <select
                id='sumberModul'
                value={values.sumberModul}
                disabled={submitting}
                onChange={(event) => {
                  setValues((current) => ({
                    ...current,
                    sumberModul: event.target.value,
                    sumberDokumenId: '',
                    nomorDokumen: '',
                    judul: '',
                    tanggalDokumen: '',
                  }))
                }}
                className='flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50'
              >
                <option value='SURAT_TUGAS'>Surat Tugas</option>
                <option value='SURAT_PERNYATAAN'>Surat Pernyataan</option>
              </select>
            </div>
          )}
        </div>
      )}

      {isModuleSource && (
        <div className='space-y-2'>
          <Label htmlFor='sumberDokumenId'>
            {values.sumberModul === 'SURAT_PERNYATAAN' ? 'Surat Pernyataan' : 'Surat Tugas'}
          </Label>
          <select
            id='sumberDokumenId'
            required
            value={values.sumberDokumenId}
            disabled={loadingSources || submitting}
            onChange={(event) => handleSourceChange(event.target.value)}
            className='flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50'
          >
            <option value=''>
              {loadingSources
                ? 'Memuat data...'
                : `Pilih ${values.sumberModul === 'SURAT_PERNYATAAN' ? 'Surat Pernyataan' : 'Surat Tugas'}`}
            </option>
            {modulOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nomorSurat} {item.tujuan ? `— ${item.tujuan}` : ''}
              </option>
            ))}
          </select>

          {sourceError && (
            <p className='text-sm text-destructive'>{sourceError}</p>
          )}

          {!loadingSources && !sourceError && modulOptions.length === 0 && (
            <p className='text-sm text-muted-foreground'>
              Tidak ada data yang tersedia untuk modul ini.
            </p>
          )}
        </div>
      )}

      {mode === 'create' && (
        <div className='space-y-2'>
          <Label htmlFor='jenisDokumenId'>Jenis Surat</Label>
          <select
            id='jenisDokumenId'
            required={isManualSource}
            value={values.jenisDokumenId}
            disabled={isModuleSource || loadingJenisDokumen || submitting}
            onChange={(event) =>
              updateValue('jenisDokumenId', event.target.value)
            }
            className='flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50'
          >
            <option value=''>
              {loadingJenisDokumen
                ? 'Memuat jenis surat...'
                : 'Pilih Jenis Surat'}
            </option>
            {jenisDokumen.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama}
              </option>
            ))}
          </select>

          {jenisDokumenError && (
            <p className='text-sm text-destructive'>{jenisDokumenError}</p>
          )}
        </div>
      )}

      {mode === 'create' && (
        <div className='space-y-2'>
          <Label htmlFor='file'>
            {isModuleSource
              ? 'File Dokumen Bertanda Tangan'
              : 'File Dokumen'}
          </Label>
          <Input
            id='file'
            type='file'
            required
            accept='.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            disabled={submitting}
            onChange={(event) =>
              handleFileChange(event.target.files?.[0] ?? null)
            }
          />
          <p className='text-xs text-muted-foreground'>
            {isModuleSource
              ? 'Unggah hasil surat yang sudah ditandatangani (PDF, DOC, atau DOCX, maks. 10 MB).'
              : 'Format PDF, DOC, atau DOCX. Ukuran maksimal 10 MB.'}
          </p>
          {values.file && (
            <p className='text-sm text-muted-foreground'>
              File dipilih: {values.file.name}
            </p>
          )}
          {fileError && (
            <p className='text-sm text-destructive'>{fileError}</p>
          )}
        </div>
      )}

      <div className='grid gap-4 sm:grid-cols-2'>
        <div className='space-y-2'>
          <Label htmlFor='nomorDokumen'>Nomor Dokumen</Label>
          <Input
            id='nomorDokumen'
            value={values.nomorDokumen}
            readOnly={isModuleSource}
            required={isManualSource}
            disabled={submitting}
            onChange={(event) =>
              updateValue('nomorDokumen', event.target.value)
            }
          />
        </div>

        <div className='space-y-2'>
          <Label htmlFor='tanggalDokumen'>Tanggal Dokumen</Label>
          <Input
            id='tanggalDokumen'
            type='date'
            value={values.tanggalDokumen}
            readOnly={isModuleSource}
            required
            disabled={submitting}
            onChange={(event) =>
              updateValue('tanggalDokumen', event.target.value)
            }
          />
        </div>
      </div>

      <div className='space-y-2'>
        <Label htmlFor='judul'>Judul Dokumen</Label>
        <Input
          id='judul'
          value={values.judul}
          readOnly={isModuleSource}
          required
          disabled={submitting}
          onChange={(event) => updateValue('judul', event.target.value)}
        />
      </div>

      <div className='space-y-2'>
        <Label htmlFor='metodeTandaTangan'>Metode Tanda Tangan</Label>
        <select
          id='metodeTandaTangan'
          value={values.metodeTandaTangan}
          disabled={submitting}
          onChange={(event) =>
            updateValue(
              'metodeTandaTangan',
              event.target.value as ArsipDokumenFormValues['metodeTandaTangan'],
            )
          }
          className='flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50'
        >
          <option value='TIDAK_DICANTUMKAN'>Tidak dicantumkan</option>
          <option value='MANUAL'>Manual</option>
          <option value='ELEKTRONIK'>Elektronik</option>
        </select>
      </div>

      <div className='space-y-2'>
        <Label htmlFor='keterangan'>Keterangan</Label>
        <Textarea
          id='keterangan'
          value={values.keterangan}
          disabled={submitting}
          placeholder='Tambahkan keterangan jika diperlukan...'
          onChange={(event) => updateValue('keterangan', event.target.value)}
        />
      </div>

      <div className='flex justify-end gap-2 border-t pt-4'>
        <Button
          type='button'
          variant='outline'
          disabled={submitting}
          onClick={onCancel}
        >
          Batal
        </Button>
        <Button
          type='submit'
          disabled={
            submitting ||
            (isModuleSource && !values.sumberDokumenId) ||
            (isManualSource && (!values.file || !values.jenisDokumenId || !values.judul || !values.tanggalDokumen))
          }
        >
          {submitting ? 'Menyimpan...' : 'Simpan'}
        </Button>
      </div>
    </form>
  )
}
