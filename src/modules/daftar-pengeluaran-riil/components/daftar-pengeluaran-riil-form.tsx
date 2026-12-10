'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import {
  BadgeCheck,
  CalendarDays,
  FileText,
  LoaderCircle,
  MapPin,
  Navigation,
  Save,
  UserRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'
import { cn } from 'cn'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { formatRupiah, getTodayDateInput } from '@/lib/format'

import { daftarPengeluaranRiilSchema } from '../schemas/daftar-pengeluaran-riil.schema'
import type { DaftarPengeluaranRiilFormValues } from '../schemas/daftar-pengeluaran-riil.schema'
import type {
  PegawaiOption,
  PpkOption,
} from '../types/daftar-pengeluaran-riil.type'

type FormInput = z.input<typeof daftarPengeluaranRiilSchema>

type DaftarPengeluaranRiilFormProps = {
  defaultValues?: FormInput
  pegawaiOptions: PegawaiOption[]
  ppkOptions: PpkOption[]
  fallbackPelaksana?: PegawaiOption
  fallbackPpk?: PpkOption
  optionsLoading: boolean
  optionsError: string | null
  submitting?: boolean
  onSubmit: (values: DaftarPengeluaranRiilFormValues) => Promise<void> | void
  onCancel: () => void
}

const inputClassName =
  'h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60'

function withFallback<T extends { id: string }>(options: T[], fallback?: T) {
  if (!fallback || options.some((item) => item.id === fallback.id)) {
    return options
  }

  return [fallback, ...options]
}

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className='space-y-4 rounded-xl border p-4 sm:p-5'>
      <div className='flex items-center gap-3'>
        <div className='flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary'>
          <Icon className='size-5' />
        </div>

        <div>
          <h3 className='text-sm font-semibold'>{title}</h3>
          <p className='mt-1 text-xs text-muted-foreground'>{description}</p>
        </div>
      </div>

      {children}
    </section>
  )
}

function Field({
  label,
  icon: Icon,
  required,
  error,
  hint,
  children,
}: {
  label: string
  icon: LucideIcon
  required?: boolean
  error?: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className='space-y-1.5'>
      <Label>
        {label}
        {required && <span className='text-destructive'> *</span>}
      </Label>

      <div className='relative'>
        <Icon className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary' />
        {children}
      </div>

      {error ? (
        <p className='text-xs text-destructive'>{error}</p>
      ) : (
        hint && <p className='text-xs text-muted-foreground'>{hint}</p>
      )}
    </div>
  )
}

export function DaftarPengeluaranRiilForm({
  defaultValues,
  pegawaiOptions,
  ppkOptions,
  fallbackPelaksana,
  fallbackPpk,
  optionsLoading,
  optionsError,
  submitting = false,
  onSubmit,
  onCancel,
}: DaftarPengeluaranRiilFormProps) {
  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<FormInput, unknown, DaftarPengeluaranRiilFormValues>({
    resolver: zodResolver(daftarPengeluaranRiilSchema),
    defaultValues: {
      pegawaiId: '',
      ppkId: '',
      nomorSpd: '',
      tanggalSpd: '',
      asal: '',
      tujuan: '',
      tanggalDokumen: getTodayDateInput(),
      ...defaultValues,
    },
  })

  const jumlah = useWatch({ control, name: 'jumlah' })
  const jumlahPreview =
    Number.isFinite(jumlah) && jumlah > 0 ? formatRupiah(jumlah) : null

  const pelaksanaChoices = withFallback(pegawaiOptions, fallbackPelaksana)
  const ppkChoices = withFallback(ppkOptions, fallbackPpk)
  const firstPpkId = ppkChoices[0]?.id
  const ppkLocked = !optionsLoading && ppkChoices.length === 1

  // Buat baru: PPK pertama terpilih otomatis. Edit atau sudah dipilih: tidak ditimpa.
  useEffect(() => {
    if (optionsLoading || !firstPpkId) return
    if (getValues('ppkId')) return

    setValue('ppkId', firstPpkId, { shouldValidate: true })
  }, [optionsLoading, firstPpkId, getValues, setValue])

  const noPpk = !optionsLoading && !optionsError && ppkChoices.length === 0

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-5'>
      <fieldset disabled={submitting} className='space-y-5'>
        <Section
          icon={UserRound}
          title='Pelaksana dan Pejabat'
          description='Pilih pelaksana perjalanan dinas dan PPK yang menyetujui.'
        >
          <Field
            label='Pelaksana Perjalanan Dinas'
            icon={UserRound}
            required
            error={errors.pegawaiId?.message ?? optionsError ?? undefined}
          >
            <select
              {...register('pegawaiId')}
              disabled={optionsLoading}
              className={inputClassName}
            >
              <option value=''>
                {optionsLoading ? 'Memuat pegawai...' : 'Pilih pelaksana'}
              </option>

              {pelaksanaChoices.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama} — {item.nipBaru}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label='Pejabat Pembuat Komitmen (PPK)'
            icon={BadgeCheck}
            required
            error={errors.ppkId?.message}
            hint={
              noPpk
                ? 'Belum ada pegawai dengan kode pengelola anggaran PPK.'
                : undefined
            }
          >
            <select
              {...register('ppkId')}
              disabled={optionsLoading}
              tabIndex={ppkLocked ? -1 : undefined}
              aria-readonly={ppkLocked || undefined}
              className={cn(
                inputClassName,
                ppkLocked && 'pointer-events-none bg-muted/50 opacity-80',
              )}
            >
              <option value=''>
                {optionsLoading ? 'Memuat PPK...' : 'Pilih PPK'}
              </option>

              {ppkChoices.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama} — {item.nipBaru}
                </option>
              ))}
            </select>
          </Field>
        </Section>

        <Section
          icon={FileText}
          title='Surat Perjalanan Dinas'
          description='Nomor dan tanggal SPD yang menjadi dasar pengeluaran.'
        >
          <div className='grid gap-4 sm:grid-cols-2'>
            <Field
              label='Nomor SPD'
              icon={FileText}
              required
              error={errors.nomorSpd?.message}
            >
              <input
                {...register('nomorSpd')}
                type='text'
                placeholder='Masukkan nomor SPD'
                className={inputClassName}
              />
            </Field>

            <Field
              label='Tanggal SPD'
              icon={CalendarDays}
              required
              error={errors.tanggalSpd?.message}
            >
              <input
                {...register('tanggalSpd')}
                type='date'
                className={inputClassName}
              />
            </Field>
          </div>
        </Section>

        <Section
          icon={Wallet}
          title='Rincian Pengeluaran'
          description='Biaya transport lokal pulang pergi.'
        >
          <div className='grid gap-4 sm:grid-cols-2'>
            <Field
              label='Asal'
              icon={MapPin}
              required
              error={errors.asal?.message}
            >
              <input
                {...register('asal')}
                type='text'
                placeholder='Contoh: Pangandaran'
                className={inputClassName}
              />
            </Field>

            <Field
              label='Tujuan'
              icon={Navigation}
              required
              error={errors.tujuan?.message}
            >
              <input
                {...register('tujuan')}
                type='text'
                placeholder='Contoh: Ciamis'
                className={inputClassName}
              />
            </Field>
          </div>

          <div className='grid gap-4 sm:grid-cols-2'>
            <Field
              label='Jumlah (Rp)'
              icon={Wallet}
              required
              error={errors.jumlah?.message}
              hint={jumlahPreview ?? 'Isi dalam rupiah, tanpa titik atau koma.'}
            >
              <input
                {...register('jumlah', { valueAsNumber: true })}
                type='number'
                inputMode='numeric'
                min={1}
                step={1}
                placeholder='0'
                className={inputClassName}
              />
            </Field>

            <Field
              label='Tanggal Dokumen'
              icon={CalendarDays}
              required
              error={errors.tanggalDokumen?.message}
            >
              <input
                {...register('tanggalDokumen')}
                type='date'
                className={inputClassName}
              />
            </Field>
          </div>
        </Section>
      </fieldset>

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
          disabled={submitting || optionsLoading}
        >
          {submitting ? (
            <LoaderCircle className='mr-2 size-4 animate-spin' />
          ) : (
            <Save className='mr-2 size-4' />
          )}
          {submitting ? 'Menyimpan...' : 'Simpan Daftar Pengeluaran'}
        </Button>
      </div>
    </form>
  )
}
