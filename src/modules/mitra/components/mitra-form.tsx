'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  BriefcaseBusiness,
  CreditCard,
  Hash,
  Landmark,
  LoaderCircle,
  MapPin,
  MapPinned,
  Phone,
  Save,
  UserRound,
  Wallet,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import {
  mitraSchema,
  type MitraInput,
} from '@/modules/mitra/schemas/mitra.schema'

import {
  createMitra,
  updateMitra,
  type Mitra,
} from '@/modules/mitra/services/mitra.service'

type MitraFormValues = {
  nik: string
  nama: string
  pekerjaan: string
  alamat: string
  bank: string
  rekening: string
  kecamatan: string
  noHp: string
}

interface MitraFormProps {
  initialData?: Mitra | null
  onSuccess: () => void
  onCancel: () => void
}

const kecamatanOptions = [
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

const bankOptions = [
  'BRI',
  'BNI',
  'MANDIRI',
  'BCA',
  'BTN',
  'BSI',
  'SEABANK',
]

function FieldWrapper({
  icon: Icon,
  children,
}: {
  icon: typeof UserRound
  children: React.ReactNode
}) {
  return (
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
      {children}
    </div>
  )
}

export function MitraForm({
  initialData,
  onSuccess,
  onCancel,
}: MitraFormProps) {
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<MitraFormValues, unknown, MitraInput>({
    resolver: zodResolver(mitraSchema),
    defaultValues: {
      nik: initialData?.nik ?? '',
      nama: initialData?.nama ?? '',
      pekerjaan: initialData?.pekerjaan ?? '',
      alamat: initialData?.alamat ?? '',
      bank: initialData?.bank ?? '',
      rekening: initialData?.rekening ?? '',
      kecamatan: initialData?.kecamatan ?? '',
      noHp: initialData?.noHp ?? '',
    },
  })

  const onSubmit = async (values: MitraInput) => {
    try {
      setSubmitting(true)
      setServerError(null)

      if (initialData) {
        await updateMitra(initialData.id, values)
      } else {
        await createMitra(values)
      }

      onSuccess()
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : 'Gagal menyimpan data mitra',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const errors = form.formState.errors

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {/* Identitas Mitra */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <UserRound className="size-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Identitas Mitra</h3>
            <p className="text-xs text-muted-foreground">
              Informasi pribadi dan domisili mitra
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="nik">
              NIK <span className="text-destructive">*</span>
            </Label>
            <FieldWrapper icon={Hash}>
              <Input
                id="nik"
                placeholder="16 digit NIK"
                maxLength={16}
                inputMode="numeric"
                aria-invalid={Boolean(errors.nik)}
                className="pl-10"
                {...form.register('nik')}
              />
            </FieldWrapper>
            {errors.nik?.message && (
              <p className="text-xs text-destructive">{errors.nik.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="nama">
              Nama Lengkap <span className="text-destructive">*</span>
            </Label>
            <FieldWrapper icon={UserRound}>
              <Input
                id="nama"
                placeholder="Nama lengkap mitra"
                aria-invalid={Boolean(errors.nama)}
                className="pl-10"
                {...form.register('nama')}
              />
            </FieldWrapper>
            {errors.nama?.message && (
              <p className="text-xs text-destructive">{errors.nama.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pekerjaan">Pekerjaan</Label>
            <FieldWrapper icon={BriefcaseBusiness}>
              <Input
                id="pekerjaan"
                placeholder="Contoh: Petugas Lapangan"
                className="pl-10"
                {...form.register('pekerjaan')}
              />
            </FieldWrapper>
          </div>

          <div className="space-y-2">
            <Label htmlFor="noHp">Nomor HP</Label>
            <FieldWrapper icon={Phone}>
              <Input
                id="noHp"
                type="tel"
                inputMode="numeric"
                maxLength={15}
                placeholder="08xxxxxxxxxx"
                aria-invalid={Boolean(errors.noHp)}
                className="pl-10"
                {...form.register('noHp')}
              />
            </FieldWrapper>
            {errors.noHp?.message && (
              <p className="text-xs text-destructive">{errors.noHp.message}</p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label>
              Kecamatan <span className="text-destructive">*</span>
            </Label>
            <Controller
              control={form.control}
              name="kecamatan"
              render={({ field }) => (
                <FieldWrapper icon={MapPinned}>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      className="w-full pl-10"
                      aria-invalid={Boolean(errors.kecamatan)}
                    >
                      <SelectValue placeholder="Pilih kecamatan" />
                    </SelectTrigger>
                    <SelectContent>
                      {kecamatanOptions.map((kecamatan) => (
                        <SelectItem key={kecamatan} value={kecamatan}>
                          {kecamatan}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldWrapper>
              )}
            />
            {errors.kecamatan?.message && (
              <p className="text-xs text-destructive">
                {errors.kecamatan.message}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="alamat">Alamat Lengkap</Label>
            <FieldWrapper icon={MapPin}>
              <Input
                id="alamat"
                placeholder="Nama jalan, RT/RW, desa, dan detail alamat"
                className="pl-10"
                {...form.register('alamat')}
              />
            </FieldWrapper>
          </div>
        </div>
      </section>

      <div className="border-t" />

      {/* Informasi Rekening */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Wallet className="size-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Informasi Rekening</h3>
            <p className="text-xs text-muted-foreground">
              Informasi bank untuk keperluan administrasi pembayaran
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Nama Bank</Label>
            <Controller
              control={form.control}
              name="bank"
              render={({ field }) => (
                <FieldWrapper icon={Landmark}>
                  <Select
                    value={field.value || ''}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="w-full pl-10">
                      <SelectValue placeholder="Pilih bank" />
                    </SelectTrigger>
                    <SelectContent>
                      {bankOptions.map((bank) => (
                        <SelectItem key={bank} value={bank}>
                          {bank === 'MANDIRI'
                            ? 'Bank Mandiri'
                            : bank === 'SEABANK'
                              ? 'SeaBank'
                              : `Bank ${bank}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldWrapper>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rekening">Nomor Rekening</Label>
            <FieldWrapper icon={CreditCard}>
              <Input
                id="rekening"
                inputMode="numeric"
                placeholder="Masukkan nomor rekening"
                aria-invalid={Boolean(errors.rekening)}
                className="pl-10"
                {...form.register('rekening')}
              />
            </FieldWrapper>
            {errors.rekening?.message && (
              <p className="text-xs text-destructive">
                {errors.rekening.message}
              </p>
            )}
          </div>
        </div>
      </section>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {serverError}
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={submitting}
        >
          Batal
        </Button>

        <Button type="submit" disabled={submitting}>
          {submitting ? (
            <>
              <LoaderCircle className="mr-2 size-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="mr-2 size-4" />
              {initialData ? 'Simpan Perubahan' : 'Tambah Mitra'}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
