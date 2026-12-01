'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  AlertTriangle,
  BriefcaseBusiness,
  LoaderCircle,
  Pencil,
  Plus,
  Save,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import {
  pengelolaAnggaranSchema,
  type PengelolaAnggaranInput,
} from '@/modules/penugasan-anggaran/schemas/penugasan-anggaran.schema'

import {
  createPengelolaAnggaran,
  updatePengelolaAnggaran,
  deletePengelolaAnggaran,
} from '@/modules/penugasan-anggaran/services/penugasan-anggaran.service'

type PengelolaAnggaranOption = {
  id: string
  kode: string
  nama: string
  pegawai: {
    id: string
    nama: string
  }[]
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: PengelolaAnggaranOption[]
  onSuccess: () => void | Promise<void>
  onSelect: (pengelola: PengelolaAnggaranOption) => void
}

export function PengelolaAnggaranCrudDialog({
  open,
  onOpenChange,
  data,
  onSuccess,
  onSelect,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<PengelolaAnggaranInput>({
    resolver: zodResolver(pengelolaAnggaranSchema),
    defaultValues: {
      kode: '',
      nama: '',
    },
  })

  const handleCreate = () => {
    setEditingId(null)
    reset({
      kode: '',
      nama: '',
    })
    setFormOpen(true)
  }

  const handleEdit = (item: PengelolaAnggaranOption) => {
    setConfirmDeleteId(null)
    setEditingId(item.id)
    reset({
      kode: item.kode,
      nama: item.nama,
    })
    setFormOpen(true)
  }

  const handleCancelForm = () => {
    setFormOpen(false)
    setEditingId(null)
    reset({
      kode: '',
      nama: '',
    })
  }

  const handleSave = async (values: PengelolaAnggaranInput) => {
    const isEditing = Boolean(editingId)

    try {
      if (editingId) {
        await updatePengelolaAnggaran(editingId, values)
      } else {
        await createPengelolaAnggaran(values)
      }

      await onSuccess()
      handleCancelForm()

      toast.success(
        isEditing
          ? 'Jenis pengelola berhasil diperbarui'
          : 'Jenis pengelola berhasil ditambahkan',
      )
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat menyimpan data',
      )
    }
  }

  const handleDelete = async (item: PengelolaAnggaranOption) => {
    setDeletingId(item.id)

    try {
      await deletePengelolaAnggaran(item.id)
      await onSuccess()

      setConfirmDeleteId(null)
      toast.success('Jenis pengelola berhasil dihapus')
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat menghapus data',
      )
    } finally {
      setDeletingId(null)
    }
  }

  const handleSelect = (item: PengelolaAnggaranOption) => {
    onSelect(item)
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleCancelForm()
          setConfirmDeleteId(null)
        }

        onOpenChange(nextOpen)
      }}
    >
      <DialogContent className='max-h-[85vh] overflow-y-auto sm:max-w-xl'>
        <DialogHeader>
          <DialogTitle>
            Kelola Jenis Pengelola Anggaran
          </DialogTitle>
          <DialogDescription>
            Tambah, edit, hapus, atau pilih jenis pengelola untuk
            melanjutkan penugasan pegawai.
          </DialogDescription>
        </DialogHeader>

        {formOpen ? (
          <form
            onSubmit={handleSubmit(handleSave)}
            className='space-y-6'
          >
            <div className='flex items-start justify-between gap-4'>
              <div className='flex items-center gap-3'>
                <div className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
                  {editingId ? (
                    <Pencil className='size-5' />
                  ) : (
                    <Plus className='size-5' />
                  )}
                </div>

                <div className='space-y-1'>
                  <h3 className='font-semibold tracking-tight'>
                    {editingId
                      ? 'Edit Jenis Pengelola'
                      : 'Tambah Jenis Pengelola'}
                  </h3>
                  <p className='text-sm text-muted-foreground'>
                    Lengkapi informasi jenis pengelola anggaran.
                  </p>
                </div>
              </div>

              <Button
                type='button'
                variant='ghost'
                size='icon'
                className='shrink-0 rounded-full'
                onClick={handleCancelForm}
                disabled={isSubmitting}
                aria-label='Tutup formulir'
              >
                <X className='size-4' />
              </Button>
            </div>

            <div className='space-y-5 rounded-xl border bg-muted/20 p-4'>
              <div className='space-y-2'>
                <label
                  htmlFor='pengelola-kode'
                  className='flex items-center gap-2 text-sm font-medium'
                >
                  <BriefcaseBusiness className='size-4 text-muted-foreground' />
                  Kode Pengelola
                </label>

                <Input
                  id='pengelola-kode'
                  placeholder='Contoh: BPP'
                  maxLength={50}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.kode)}
                  className='h-10 bg-background'
                  {...register('kode')}
                />

                {errors.kode && (
                  <p className='text-sm text-destructive'>
                    {errors.kode.message}
                  </p>
                )}

                <p className='text-xs text-muted-foreground'>
                  Maksimal 50 karakter.
                </p>
              </div>

              <div className='space-y-2'>
                <label
                  htmlFor='pengelola-nama'
                  className='flex items-center gap-2 text-sm font-medium'
                >
                  <Wallet className='size-4 text-muted-foreground' />
                  Nama Pengelola
                </label>

                <Input
                  id='pengelola-nama'
                  placeholder='Contoh: Bendahara Pengeluaran Pembantu'
                  maxLength={200}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.nama)}
                  className='h-10 bg-background'
                  {...register('nama')}
                />

                {errors.nama && (
                  <p className='text-sm text-destructive'>
                    {errors.nama.message}
                  </p>
                )}

                <p className='text-xs text-muted-foreground'>
                  Maksimal 200 karakter.
                </p>
              </div>
            </div>

            <div className='flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'>
              <Button
                type='button'
                variant='outline'
                onClick={handleCancelForm}
                disabled={isSubmitting}
              >
                Batal
              </Button>

              <Button
                type='submit'
                disabled={isSubmitting}
                className='gap-2'
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle className='size-4 animate-spin' />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    {editingId ? (
                      <Save className='size-4' />
                    ) : (
                      <Plus className='size-4' />
                    )}
                    {editingId ? 'Simpan Perubahan' : 'Tambah Pengelola'}
                  </>
                )}
              </Button>
            </div>
          </form>
        ) : (
          <div className='space-y-5'>
            <div className='flex flex-col gap-3 rounded-xl border bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between'>
              <div className='flex items-center gap-3'>
                <div className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
                  <BriefcaseBusiness className='size-5' />
                </div>

                <div>
                  <p className='font-semibold'>Daftar Jenis Pengelola</p>
                  <p className='text-sm text-muted-foreground'>
                    {data.length} jenis pengelola terdaftar
                  </p>
                </div>
              </div>

              <Button
                onClick={handleCreate}
                className='gap-2'
              >
                <Plus className='size-4' />
                Tambah Jenis
              </Button>
            </div>

            {data.length === 0 ? (
              <div className='flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center'>
                <div className='mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted'>
                  <Wallet className='size-7 text-muted-foreground' />
                </div>

                <h3 className='font-semibold'>
                  Belum Ada Jenis Pengelola
                </h3>

                <p className='mt-1 max-w-sm text-sm text-muted-foreground'>
                  Belum ada jenis pengelola anggaran. Tambahkan data terlebih
                  dahulu untuk mulai melakukan penugasan pegawai.
                </p>

                <Button
                  className='mt-5 gap-2'
                  onClick={handleCreate}
                >
                  <Plus className='size-4' />
                  Tambah Pengelola Pertama
                </Button>
              </div>
            ) : (
              <ul className='space-y-3'>
                {data.map((item) => {
                  const isConfirming = confirmDeleteId === item.id
                  const isDeleting = deletingId === item.id
                  const totalPegawai = item.pegawai?.length ?? 0

                  return (
                    <li
                      key={item.id}
                      className={`overflow-hidden rounded-xl border bg-card transition-colors ${isConfirming
                          ? 'border-destructive/50'
                          : 'hover:border-primary/40'
                        }`}
                    >
                      <div className='flex items-start justify-between gap-3 p-4'>
                        <div className='flex min-w-0 items-start gap-3'>
                          <div className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
                            <Wallet className='size-5' />
                          </div>

                          <div className='min-w-0 space-y-1.5'>
                            <h3 className='font-semibold leading-tight'>
                              {item.nama}
                            </h3>

                            <span className='inline-block rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-medium text-muted-foreground'>
                              {item.kode}
                            </span>
                          </div>
                        </div>

                        <div className='flex shrink-0 items-center gap-1'>
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon'
                            className='size-8 text-muted-foreground hover:text-primary'
                            onClick={() => handleEdit(item)}
                            disabled={isDeleting}
                            aria-label={`Edit ${item.nama}`}
                          >
                            <Pencil className='size-4' />
                          </Button>

                          <Button
                            type='button'
                            variant='ghost'
                            size='icon'
                            className='size-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
                            onClick={() => setConfirmDeleteId(item.id)}
                            disabled={isDeleting || isConfirming}
                            aria-label={`Hapus ${item.nama}`}
                          >
                            <Trash2 className='size-4' />
                          </Button>
                        </div>
                      </div>

                      {isConfirming ? (
                        <div className='space-y-3 border-t border-destructive/30 bg-destructive/5 p-4'>
                          <div className='flex items-start gap-2 text-sm'>
                            <AlertTriangle className='mt-0.5 size-4 shrink-0 text-destructive' />
                            <p>
                              Hapus <span className='font-semibold'>{item.nama}</span>?
                              Tindakan ini tidak dapat dibatalkan.
                            </p>
                          </div>

                          <div className='flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'>
                            <Button
                              type='button'
                              variant='outline'
                              size='sm'
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={isDeleting}
                            >
                              Batal
                            </Button>

                            <Button
                              type='button'
                              variant='destructive'
                              size='sm'
                              className='gap-2'
                              onClick={() => handleDelete(item)}
                              disabled={isDeleting}
                            >
                              {isDeleting ? (
                                <LoaderCircle className='size-4 animate-spin' />
                              ) : (
                                <Trash2 className='size-4' />
                              )}
                              {isDeleting ? 'Menghapus...' : 'Ya, hapus'}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className='flex items-center justify-between gap-3 border-t bg-muted/20 px-4 py-3'>
                          <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                            <Users className='size-4' />
                            <span>{totalPegawai} pegawai ditugaskan</span>
                          </div>

                          <Button
                            type='button'
                            size='sm'
                            onClick={() => handleSelect(item)}
                            className='gap-2'
                          >
                            <UserPlus className='size-3.5' />
                            Tugaskan
                          </Button>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}