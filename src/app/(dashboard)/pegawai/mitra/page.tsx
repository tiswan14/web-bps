
'use client'

import { useCallback, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  LoaderCircle,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import { useMitra } from '@/modules/mitra/hooks/use-mitra'
import { MitraDialog } from '@/modules/mitra/components/mitra-dialog'
import { MitraTable } from '@/modules/mitra/components/mitra-table'
import {
  deleteMitra,
  type Mitra,
} from '@/modules/mitra/services/mitra.service'

export default function MitraPage() {
  const { data, loading, error, refetch } = useMitra()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedMitra, setSelectedMitra] = useState<Mitra | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Mitra | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleAdd = () => {
    setSelectedMitra(null)
    setDialogOpen(true)
  }

  const handleEdit = (mitra: Mitra) => {
    setSelectedMitra(mitra)
    setDialogOpen(true)
  }

  const handleSuccess = useCallback(() => {
    toast.success(
      selectedMitra
        ? 'Data mitra berhasil diperbarui'
        : 'Mitra berhasil ditambahkan',
    )

    void refetch()
  }, [refetch, selectedMitra])

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return

    try {
      setDeleting(true)

      await deleteMitra(deleteTarget.id)

      toast.success('Data mitra berhasil dihapus')
      setDeleteTarget(null)

      await refetch()
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Gagal menghapus data mitra',
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Data Mitra
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola data mitra dan informasi administrasi.
          </p>
        </div>

        <Button onClick={handleAdd}>
          <Plus className="mr-2 size-4" />
          Tambah Mitra
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Users className="size-5" />
            </div>

            <div>
              <CardTitle>Daftar Mitra</CardTitle>
              <CardDescription>
                Total {data.length} mitra terdaftar
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              <AlertCircle className="size-4 shrink-0" />
              <span className="flex-1">{error}</span>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-destructive"
                onClick={() => void refetch()}
              >
                Coba lagi
              </Button>
            </div>
          )}

          <MitraTable
            data={data}
            loading={loading}
            onEdit={handleEdit}
            onDelete={(mitra) => setDeleteTarget(mitra)}
          />
        </CardContent>
      </Card>

      <MitraDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialData={selectedMitra}
        onSuccess={handleSuccess}
      />

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
        }}
      >
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-xl gap-0 overflow-hidden rounded-2xl border p-0 shadow-xl">
          {/* Header */}
          <div className="flex items-start gap-4 border-b px-7 py-6">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/10">
              <Trash2 className="size-5 text-destructive" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <AlertDialogTitle className="text-lg font-semibold tracking-tight">
                  Hapus Data Mitra
                </AlertDialogTitle>
              </div>

              <AlertDialogDescription className="text-sm leading-relaxed">
                Apakah Anda yakin ingin menghapus data mitra ini? Periksa
                informasi berikut sebelum melanjutkan.
              </AlertDialogDescription>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-5 px-7 py-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Informasi mitra
                </p>

                <span className="rounded-md border bg-muted/50 px-2 py-1 text-[10px] font-medium text-muted-foreground">
                  DATA TERPILIH
                </span>
              </div>

              <div className="rounded-xl border bg-muted/20 p-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Nama lengkap
                    </p>
                    <p className="wrap-break-word text-sm font-semibold">
                      {deleteTarget?.nama ?? '-'}
                    </p>
                  </div>

                  <div className="min-w-0 space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Nomor Induk Kependudukan
                    </p>
                    <p className="break-all font-mono text-sm font-medium">
                      {deleteTarget?.nik ?? '-'}
                    </p>
                  </div>

                  <div className="min-w-0 space-y-1 sm:col-span-2">
                    <p className="text-xs text-muted-foreground">
                      Kecamatan
                    </p>
                    <p className="text-sm font-medium">
                      {deleteTarget?.kecamatan ?? '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />

              <div className="space-y-1">
                <p className="text-sm font-semibold text-destructive">
                  Perhatian
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Data mitra akan dihapus secara permanen dari sistem. Data
                  yang sudah dihapus tidak dapat dikembalikan.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <AlertDialogFooter className="flex flex-col-reverse gap-3 border-t bg-muted/20 px-7 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
              <ShieldAlert className="size-4" />
              <span>Tindakan permanen</span>
            </div>

            <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
              <AlertDialogCancel
                disabled={deleting}
                className="mt-0 h-10 rounded-lg px-5"
              >
                Batal
              </AlertDialogCancel>

              <AlertDialogAction
                onClick={(event) => {
                  event.preventDefault()
                  void handleDelete()
                }}
                disabled={deleting}
                className="h-10 rounded-lg bg-destructive px-5 font-semibold text-destructive-foreground hover:bg-destructive/90 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <LoaderCircle className="mr-2 size-4 animate-spin" />
                    Menghapus...
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-2 size-4" />
                    Hapus Permanen
                  </>
                )}
              </AlertDialogAction>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
