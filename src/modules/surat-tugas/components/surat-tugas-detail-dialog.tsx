'use client'

import { useState, type ReactNode } from 'react'
import {
  Archive,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Download,
  FileText,
  Hash,
  LoaderCircle,
  MapPin,
  Scale,
  Trash2,
  UserRound,
  UsersRound,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import {
  getSuratTugasArsipUrl,
  type SuratTugas,
} from '../services/surat-tugas.service'

type Props = {
  open: boolean
  suratTugas: SuratTugas | null
  arsipBusy?: boolean
  onDeleteArsip?: () => Promise<void> | void
  onOpenChange: (open: boolean) => void
}

const statusLabel: Record<SuratTugas['status'], string> = {
  DRAFT: 'Draft',
  DIARSIPKAN: 'Diarsipkan',
}

function formatTanggal(value: string) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value))
}

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof FileText
  title: string
  description: string
}) {
  return (
    <div className='mb-5 flex items-start gap-3'>
      <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
        <Icon className='size-5' />
      </div>
      <div className='min-w-0'>
        <h3 className='font-semibold tracking-tight'>{title}</h3>
        <p className='mt-0.5 text-xs text-muted-foreground'>{description}</p>
      </div>
    </div>
  )
}

function InfoItem({
  icon: Icon,
  label,
  children,
  className = '',
}: {
  icon: typeof FileText
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <div className='mb-1.5 flex items-center gap-2 text-xs text-muted-foreground'>
        <Icon className='size-3.5' />
        <span>{label}</span>
      </div>
      <div className='text-sm font-medium leading-relaxed'>{children}</div>
    </div>
  )
}

function SummaryCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof FileText
  label: string
  value: string
}) {
  return (
    <div className='rounded-xl border bg-card p-3.5'>
      <div className='mb-2 flex items-center gap-2 text-muted-foreground'>
        <Icon className='size-4' />
        <span className='text-xs'>{label}</span>
      </div>
      <p className='truncate text-sm font-semibold'>{value}</p>
    </div>
  )
}

function ListContent({ items }: { items: string[] }) {
  if (!items.length) {
    return <p className='text-sm italic text-muted-foreground'>Belum ada data</p>
  }

  return (
    <ol className='space-y-2'>
      {items.map((item, index) => (
        <li key={`${index}-${item}`} className='flex gap-3 text-sm leading-relaxed'>
          <span className='flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground'>
            {String.fromCharCode(97 + index)}
          </span>
          <span className='pt-0.5'>{item}</span>
        </li>
      ))}
    </ol>
  )
}

function formatUkuran(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

type ArsipSectionProps = {
  suratTugas: SuratTugas
  busy: boolean
  onDelete?: () => Promise<void> | void
}

function ArsipSection({
  suratTugas,
  busy,
  onDelete,
}: ArsipSectionProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const arsip = suratTugas.fileArsip

  return (
    <section className='rounded-xl border bg-card p-5'>
      <SectionHeading
        icon={Archive}
        title='Arsip Dokumen'
        description='Scan surat tugas yang sudah ditandatangani'
      />

      {arsip ? (
        <div className='space-y-4'>
          <div className='flex items-center gap-3 rounded-lg border bg-muted/30 p-3'>
            <div className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
              <FileText className='size-5' />
            </div>

            <div className='min-w-0 flex-1'>
              <p className='truncate text-sm font-medium'>{arsip.namaFile}</p>
              <p className='text-xs text-muted-foreground'>
                {formatUkuran(arsip.ukuran)} · Diunggah{' '}
                {formatTanggal(arsip.uploadedAt)}
              </p>
            </div>
          </div>

          <div className='flex flex-wrap gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => {
                window.location.href = getSuratTugasArsipUrl(
                  suratTugas.id,
                  true,
                )
              }}
            >
              <Download className='size-4' />
              Unduh
            </Button>

            {!confirmDelete && (
              <Button
                type='button'
                variant='outline'
                size='sm'
                className='text-destructive'
                disabled={busy}
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className='size-4' />
                Hapus Arsip
              </Button>
            )}
          </div>

          {confirmDelete && (
            <div className='flex flex-wrap items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3'>
              <p className='text-xs text-destructive'>
                Hapus arsip? Surat tugas akan kembali menjadi draft.
              </p>

              <Button
                type='button'
                variant='destructive'
                size='sm'
                disabled={busy}
                onClick={async () => {
                  await onDelete?.()
                  setConfirmDelete(false)
                }}
              >
                {busy ? (
                  <LoaderCircle className='size-4 animate-spin' />
                ) : (
                  <Trash2 className='size-4' />
                )}
                Ya, hapus
              </Button>

              <Button
                type='button'
                variant='outline'
                size='sm'
                disabled={busy}
                onClick={() => setConfirmDelete(false)}
              >
                Batal
              </Button>
            </div>
          )}
        </div>
      ) : (
        <p className='text-sm text-muted-foreground'>
          Belum ada arsip dokumen untuk surat tugas ini.
        </p>
      )}
    </section>
  )
}

export function SuratTugasDetailDialog({
  open,
  suratTugas,
  arsipBusy = false,
  onDeleteArsip,
  onOpenChange,
}: Props) {
  if (!suratTugas) return null

  const statusVariant =
    suratTugas.status === 'DIARSIPKAN'
      ? 'default'
      : 'secondary'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] gap-0 overflow-hidden p-0 sm:max-w-5xl'>
        <DialogHeader className='border-b bg-muted/20 px-6 py-5 pr-12'>
          <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex min-w-0 items-start gap-3'>
              <div className='flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm'>
                <FileText className='size-6' />
              </div>
              <div className='min-w-0'>
                <div className='mb-1 flex items-center gap-2'>
                  <span className='text-[10px] font-semibold uppercase tracking-[0.16em] text-primary'>
                    Administrasi
                  </span>
                  <span className='size-1 rounded-full bg-muted-foreground/50' />
                  <span className='text-[10px] text-muted-foreground'>
                    Dokumen penugasan
                  </span>
                </div>
                <DialogTitle className='text-xl tracking-tight'>
                  Detail Surat Tugas
                </DialogTitle>
                <DialogDescription className='mt-1 text-xs'>
                  Informasi lengkap dokumen dan peserta penugasan
                </DialogDescription>
              </div>
            </div>

            <Badge variant={statusVariant} className='w-fit gap-1.5 px-3 py-1'>
              <BadgeCheck className='size-3.5' />
              {statusLabel[suratTugas.status]}
            </Badge>
          </div>
        </DialogHeader>

        <div className='max-h-[calc(90vh-105px)] space-y-6 overflow-y-auto p-6'>
          <section className='space-y-3'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
              <Hash className='size-3.5' />
              Identitas dokumen
            </div>
            <div className='rounded-xl border bg-card p-4'>
              <p className='break-all text-base font-semibold tracking-tight sm:text-lg'>
                {suratTugas.nomorSurat}
              </p>
              <p className='mt-1 text-xs text-muted-foreground'>
                Nomor surat tugas
              </p>
            </div>

            <div className='grid gap-3 sm:grid-cols-3'>
              <SummaryCard
                icon={CalendarDays}
                label='Tanggal surat'
                value={formatTanggal(suratTugas.tanggalSurat)}
              />
              <SummaryCard
                icon={ClipboardList}
                label='Pelaksanaan'
                value={formatTanggal(suratTugas.tanggalPelaksanaan)}
              />
              <SummaryCard
                icon={UsersRound}
                label='Total peserta'
                value={`${suratTugas.peserta.length} orang`}
              />
            </div>
          </section>

          <section className='rounded-xl border bg-card p-5'>
            <SectionHeading
              icon={Scale}
              title='Landasan Surat'
              description='Dasar pertimbangan dan dasar hukum penerbitan'
            />
            <div className='grid gap-6 md:grid-cols-2'>
              <div className='min-w-0'>
                <p className='mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Menimbang
                </p>
                <ListContent items={suratTugas.menimbang} />
              </div>
              <div className='min-w-0 border-t pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0'>
                <p className='mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                  Mengingat
                </p>
                <ListContent items={suratTugas.mengingat} />
              </div>
            </div>
          </section>

          <section className='rounded-xl border bg-card p-5'>
            <SectionHeading
              icon={ClipboardList}
              title='Informasi Penugasan'
              description='Rincian kegiatan dan lokasi pelaksanaan tugas'
            />
            <div className='grid gap-5 sm:grid-cols-2'>
              <InfoItem
                icon={BookOpen}
                label='Tujuan penugasan'
                className='sm:col-span-2'
              >
                {suratTugas.tujuan}
              </InfoItem>
              <InfoItem icon={CalendarDays} label='Tanggal pelaksanaan'>
                {formatTanggal(suratTugas.tanggalPelaksanaan)}
              </InfoItem>
              <InfoItem icon={MapPin} label='Lokasi pelaksanaan'>
                {suratTugas.lokasiPelaksanaan}
              </InfoItem>
            </div>
          </section>

          <section className='rounded-xl border bg-card p-5'>
            <SectionHeading
              icon={UserRound}
              title='Penandatangan'
              description='Pejabat yang bertanggung jawab atas surat tugas'
            />
            <div className='grid gap-5 sm:grid-cols-2'>
              <InfoItem icon={UserRound} label='Nama'>
                {suratTugas.namaPenandatangan}
              </InfoItem>
              <InfoItem icon={BadgeCheck} label='Jabatan'>
                {suratTugas.jabatanPenandatangan}
              </InfoItem>
            </div>
          </section>

          <section className='overflow-hidden rounded-xl border bg-card'>
            <div className='flex flex-col gap-3 border-b p-5 sm:flex-row sm:items-center sm:justify-between'>
              <SectionHeading
                icon={UsersRound}
                title='Daftar Peserta'
                description='Pegawai dan mitra yang tercantum dalam penugasan'
              />
              <Badge variant='secondary' className='w-fit gap-1.5'>
                <UsersRound className='size-3.5' />
                {suratTugas.peserta.length} peserta
              </Badge>
            </div>

            {suratTugas.peserta.length === 0 ? (
              <div className='flex flex-col items-center justify-center gap-2 px-4 py-12 text-center'>
                <UsersRound className='size-8 text-muted-foreground/50' />
                <p className='text-sm font-medium'>Belum ada peserta</p>
                <p className='text-xs text-muted-foreground'>
                  Data peserta penugasan belum tersedia
                </p>
              </div>
            ) : (
              <div className='overflow-x-auto'>
                <table className='w-full min-w-170 text-sm'>
                  <thead>
                    <tr className='bg-muted/40 text-left text-xs text-muted-foreground'>
                      <th className='w-14 px-5 py-3 font-medium'>No.</th>
                      <th className='px-4 py-3 font-medium'>Nama peserta</th>
                      <th className='px-4 py-3 font-medium'>Jenis</th>
                      <th className='px-4 py-3 font-medium'>Jabatan</th>
                      <th className='px-4 py-3 font-medium'>Wilayah tugas</th>
                    </tr>
                  </thead>
                  <tbody className='divide-y'>
                    {suratTugas.peserta.map((peserta, index) => (
                      <tr
                        key={peserta.id}
                        className='transition-colors hover:bg-muted/30'
                      >
                        <td className='px-5 py-3.5 text-xs tabular-nums text-muted-foreground'>
                          {String(index + 1).padStart(2, '0')}
                        </td>
                        <td className='px-4 py-3.5'>
                          <div className='font-medium'>{peserta.nama}</div>
                        </td>
                        <td className='px-4 py-3.5'>
                          <Badge variant='outline' className='font-normal'>
                            {peserta.jenisPeserta}
                          </Badge>
                        </td>
                        <td className='px-4 py-3.5 text-muted-foreground'>
                          {peserta.jabatan || '-'}
                        </td>
                        <td className='px-4 py-3.5 text-muted-foreground'>
                          {peserta.asalKecamatan || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className='flex items-center justify-between border-t bg-muted/20 px-5 py-3'>
              <span className='text-xs text-muted-foreground'>
                Total peserta terdaftar
              </span>
              <span className='text-sm font-semibold tabular-nums'>
                {suratTugas.peserta.length} orang
              </span>
            </div>
          </section>

          <ArsipSection
            suratTugas={suratTugas}
            busy={arsipBusy}
            onDelete={onDeleteArsip}
          />

          <div className='flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground'>
            <FileText className='size-3.5 shrink-0' />
            <span>Detail dokumen Surat Tugas SIMARLIN</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
