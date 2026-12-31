'use client'

import { useEffect } from 'react'
import {
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { SuratPengantar } from '../types'

interface SuratPengantarRowActionsProps {
  onDetail: () => void
  onEdit: () => void
  onDelete: () => void
}

export function SuratPengantarRowActions({
  onDetail,
  onEdit,
  onDelete,
}: SuratPengantarRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        aria-label="Aksi surat pengantar"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-600 transition hover:border-slate-200 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-[#0d182d] dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-[#152442] dark:hover:text-white"
      >
        <MoreHorizontal className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-40 rounded-xl border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-[#0b1324] dark:text-slate-100"
      >
        <DropdownMenuItem
          onClick={onDetail}
          className="cursor-pointer gap-2 rounded-lg focus:bg-slate-100 dark:focus:bg-[#14223d]"
        >
          <Eye className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          Detail
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onEdit}
          className="cursor-pointer gap-2 rounded-lg focus:bg-slate-100 dark:focus:bg-[#14223d]"
        >
          <Pencil className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator className="dark:bg-slate-800" />
        <DropdownMenuItem
          onClick={onDelete}
          className="cursor-pointer gap-2 rounded-lg text-rose-600 focus:bg-rose-50 focus:text-rose-700 dark:text-rose-400 dark:focus:bg-rose-950/60 dark:focus:text-rose-300"
        >
          <Trash2 className="h-4 w-4" />
          Hapus
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface SuratPengantarDetailModalProps {
  data: SuratPengantar | null
  onClose: () => void
}

export function SuratPengantarDetailModal({
  data,
  onClose,
}: SuratPengantarDetailModalProps) {
  const row = data as
    | (SuratPengantar & {
        arsipUrl?: string | null
        arsipFileName?: string | null
      })
    | null

  return (
    <Dialog open={Boolean(data)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto rounded-2xl border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-[#0b1324] dark:text-slate-100">
        <DialogHeader className="border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
                Detail Surat Pengantar
              </DialogTitle>
              <DialogDescription className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {data?.nomorSurat ?? '-'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {data && (
          <div className="space-y-4 py-2 text-sm">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0d182d] sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tempat & Tanggal
                </p>
                <p className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {data.tempatSurat}, {data.tanggalSurat}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tujuan
                </p>
                <p className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {data.tujuan}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pengirim
                </p>
                <p className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {data.pengirimNama}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  NIP: {data.pengirimNip || '-'} • {data.pengirimJabatan}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Penerima
                </p>
                <p className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {data.penerimaNama}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {data.penerimaJabatan}
                  {data.penerimaNip ? ` • NIP: ${data.penerimaNip}` : ''}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Daftar Naskah / Lampiran
              </p>
              <div className="overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 dark:bg-[#101c33] dark:text-slate-300">
                    <tr>
                      <th className="px-3 py-2">No</th>
                      <th className="px-3 py-2">Naskah</th>
                      <th className="px-3 py-2">Banyaknya</th>
                      <th className="px-3 py-2">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {data.items.map((item, idx) => (
                      <tr key={item.id}>
                        <td className="px-3 py-2 text-slate-500 dark:text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                          {item.naskah}
                        </td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                          {item.banyaknya}
                        </td>
                        <td className="px-3 py-2 text-slate-500 dark:text-slate-400">
                          {item.keterangan || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {row?.arsipUrl && (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs dark:border-emerald-500/30 dark:bg-emerald-500/10">
                <span className="truncate font-medium text-emerald-800 dark:text-emerald-300">
                  Arsip: {row.arsipFileName || 'Dokumen PDF'}
                </span>
                <a
                  href={row.arsipUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ml-3 shrink-0 font-semibold text-emerald-700 underline hover:text-emerald-900 dark:text-emerald-300"
                >
                  Buka PDF
                </a>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

interface DeleteSuratPengantarModalProps {
  open: boolean
  nomorSurat: string
  loading: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function DeleteSuratPengantarModal({
  open,
  nomorSurat,
  loading,
  onCancel,
  onConfirm,
}: DeleteSuratPengantarModalProps) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <AlertDialogContent className="rounded-2xl border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-[#0b1324] dark:text-slate-100">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-slate-900 dark:text-white">
            Hapus Surat Pengantar?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-slate-500 dark:text-slate-400">
            Data surat dengan nomor{' '}
            <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
              {nomorSurat}
            </span>{' '}
            akan dihapus permanen.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={loading}
            className="rounded-xl dark:border-slate-700 dark:bg-[#0d182d] dark:text-slate-200 dark:hover:bg-[#152442]"
          >
            Batal
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={loading}
            onClick={(e) => {
              e.preventDefault()
              onConfirm()
            }}
            className="rounded-xl bg-rose-600 text-white hover:bg-rose-700"
          >
            {loading && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

interface TopRightToastProps {
  message: string | null
  onClose: () => void
}

export function TopRightToast({ message, onClose }: TopRightToastProps) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [message, onClose])

  if (!message) return null

  return (
    <div className="fixed right-5 top-5 z-50 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 shadow-lg dark:border-emerald-500/30 dark:bg-[#0b1324] dark:text-slate-100">
      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="ml-1 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#14223d] dark:hover:text-slate-200"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
