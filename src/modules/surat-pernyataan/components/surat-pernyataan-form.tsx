'use client'

import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  CalendarDays,
  FileText,
  LoaderCircle,
  MapPinned,
  MessageSquareText,
  Save,
  UserRound,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

import { getPegawai } from '@/modules/pegawai/services/pegawai.service'
import type { Pegawai } from '@/modules/pegawai/types/pegawai.type'

import { suratPernyataanSchema } from '../schemas/surat-pernyataan.schema'
import type { SuratPernyataanFormValues } from '../schemas/surat-pernyataan.schema'

type FormInput = z.input<typeof suratPernyataanSchema>

type SuratPernyataanFormProps = {
  defaultValues?: FormInput
  submitting?: boolean
  onSubmit: (values: SuratPernyataanFormValues) => Promise<void> | void
  onCancel: () => void
}

const inputClassName =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60'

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

      {error && (
        <p className='text-xs text-destructive'>{error}</p>
      )}
    </div>
  )
}

export function SuratPernyataanForm({
  defaultValues,
  submitting = false,
  onSubmit,
  onCancel,
}: SuratPernyataanFormProps) {
  const [pegawai, setPegawai] = useState<Pegawai[]>([])
  const [loadingPegawai, setLoadingPegawai] = useState(true)
  const [pegawaiError, setPegawaiError] = useState<string | null>(null)
  const [tanggalHariIni] = useState(() => {
    const date = new Date()

    return new Date(
      date.getTime() - date.getTimezoneOffset() * 60_000,
    ).toISOString().slice(0, 10)
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInput, unknown, SuratPernyataanFormValues>({
    resolver: zodResolver(suratPernyataanSchema),
    defaultValues: {
      pegawaiId: '',
      nomorSurat: '',
      jenisPerjalanan: 'DALAM_KOTA',
      tanggalPelaksanaan: '',
      tanggalSurat: tanggalHariIni,
      keterangan: '',
      ...defaultValues,
    },
  })

  useEffect(() => {
    const controller = new AbortController()

    async function loadPegawai() {
      setLoadingPegawai(true)
      setPegawaiError(null)

      try {
        const response = await getPegawai({
          page: 1,
          limit: 100,
          signal: controller.signal,
        })

        if (controller.signal.aborted) return

        setPegawai(response.data.filter((item) => item.aktif))
      } catch (error) {
        if (controller.signal.aborted) return

        setPegawaiError(
          error instanceof Error
            ? error.message
            : 'Gagal mengambil data pegawai',
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoadingPegawai(false)
        }
      }
    }

    void loadPegawai()

    return () => controller.abort()
  }, [])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-5'>
      <fieldset disabled={submitting} className='space-y-5'>
        {/* Identitas Pelaksana */}
        <section className='space-y-4 rounded-xl border p-4 sm:p-5'>
          <div className='flex items-center gap-3'>
            <div className='flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary'>
              <UserRound className='size-5' />
            </div>

            <div>
              <h3 className='text-sm font-semibold'>Identitas Pelaksana</h3>
              <p className='mt-1 text-xs text-muted-foreground'>
                Pilih pegawai aktif yang melaksanakan perjalanan dinas.
              </p>
            </div>
          </div>

          <Field
            label='Nama Pegawai'
            required
            error={errors.pegawaiId?.message ?? pegawaiError ?? undefined}
          >
            <div className='relative'>
              <UserRound className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
              <select
                {...register('pegawaiId')}
                className={`${inputClassName} pl-9`}
                disabled={loadingPegawai || submitting}
              >
                <option value=''>
                  {loadingPegawai ? 'Memuat pegawai...' : 'Pilih pegawai'}
                </option>

                {pegawai.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nama} — {item.nipBaru}
                  </option>
                ))}
              </select>
            </div>
          </Field>

          {!loadingPegawai && pegawai.length === 0 && !pegawaiError && (
            <p className='text-xs text-muted-foreground'>
              Tidak ada pegawai aktif yang tersedia.
            </p>
          )}
        </section>

        {/* Informasi Surat Pernyataan */}
        <section className='space-y-4 rounded-xl border p-4 sm:p-5'>
          <div className='flex items-center gap-3'>
            <div className='flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary'>
              <FileText className='size-5' />
            </div>

            <div>
              <h3 className='text-sm font-semibold'>
                Informasi Surat Pernyataan
              </h3>
              <p className='mt-1 text-xs text-muted-foreground'>
                Lengkapi nomor dan informasi perjalanan dinas.
              </p>
            </div>
          </div>

          <Field
            label='Nomor Surat Pernyataan'
            required
            error={errors.nomorSurat?.message}
          >
            <div className='relative'>
              <FileText className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
              <input
                {...register('nomorSurat')}
                type='text'
                placeholder='Masukkan nomor surat'
                className={`${inputClassName} pl-9`}
              />
            </div>
          </Field>

          <Field
            label='Jenis Perjalanan Dinas'
            required
            error={errors.jenisPerjalanan?.message}
          >
            <div className='relative'>
              <MapPinned className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
              <select
                {...register('jenisPerjalanan')}
                className={`${inputClassName} pl-9`}
              >
                <option value='DALAM_KOTA'>Dalam Kota</option>
                <option value='LUAR_KOTA'>Luar Kota</option>
              </select>
            </div>
          </Field>

          <div className='grid gap-4 sm:grid-cols-2'>
            <Field
              label='Tanggal Pelaksanaan'
              required
              error={errors.tanggalPelaksanaan?.message}
            >
              <div className='relative'>
                <CalendarDays className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
                <input
                  {...register('tanggalPelaksanaan')}
                  type='date'
                  className={`${inputClassName} pl-9`}
                />
              </div>
            </Field>

            <Field
              label='Tanggal Surat'
              required
              error={errors.tanggalSurat?.message}
            >
              <div className='relative'>
                <CalendarDays className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
                <input
                  {...register('tanggalSurat')}
                  type='date'
                  className={`${inputClassName} pl-9`}
                />
              </div>
            </Field>
          </div>

          <Field
            label='Keterangan'
            error={errors.keterangan?.message}
          >
            <div className='relative'>
              <MessageSquareText className='absolute left-3 top-3 size-4 text-muted-foreground' />
              <textarea
                {...register('keterangan')}
                rows={3}
                placeholder='Tambahkan keterangan jika diperlukan'
                className='w-full resize-y rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring'
              />
            </div>
          </Field>
        </section>
      </fieldset>

      {/* Actions */}
      <div className='flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end'>
        <Button
          type='button'
          variant='outline'
          className='cursor-pointer'
          onClick={onCancel}
          disabled={submitting}
        >
          Batal
        </Button>

        <Button
          type='submit'
          className='cursor-pointer'
          disabled={submitting || loadingPegawai}
        >
          {submitting ? (
            <LoaderCircle className='mr-2 size-4 animate-spin' />
          ) : (
            <Save className='mr-2 size-4' />
          )}
          {submitting ? 'Menyimpan...' : 'Simpan Surat Pernyataan'}
        </Button>
      </div>
    </form>
  )
}
