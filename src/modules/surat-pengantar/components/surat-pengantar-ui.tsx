'use client'

import { useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  Eye,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { SuratPengantar } from '../types'

export function TopRightToast({
  message,
  onClose,
}: {
  message: string | null
  onClose: () => void
}) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [message, onClose])

  if (!message) return null

  return (
    <div className="fixed right-5 top-5 z-50 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 shadow-lg">
      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="ml-1 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        aria-label="Tutup notifikasi"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

export function SuratPengantarRowActions({
  onDetail,
  onEdit,
  onDelete,
}: {
  onDetail: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)

  const toggleMenu = () => {
    if (open) {
      setOpen(false)
      return
    }
    const rect = buttonRef.current?.getBoundingClientRect()
    if (rect) {
      const menuWidth = 176
      const left = Math.max(12, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12))
      const top = rect.bottom + 6
      setCoords({ top, left })
    }
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const closeOnScroll = () => setOpen(false)
    window.addEventListener('scroll', closeOnScroll, true)
    window.addEventListener('resize', closeOnScroll)
    return () => {
      window.removeEventListener('scroll', closeOnScroll, true)
      window.removeEventListener('resize', closeOnScroll)
    }
  }, [open])

  return (
    <div className="relative inline-block text-left">
      <Button
        ref={buttonRef}
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-lg text-slate-600 hover:bg-slate-100"
        onClick={toggleMenu}
        aria-label="Aksi baris"
      >
        <MoreHorizontal className="h-4 w-4" />
      </Button>

      {open && coords && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div
            style={{ top: coords.top, left: coords.left }}
            className="fixed z-50 w-44 rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl"
          >
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onDetail()
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
            >
              <Eye className="h-4 w-4 text-slate-500" />
              Lihat detail
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onEdit()
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-4 w-4 text-slate-500" />
              Edit
            </button>
            <div className="my-1 border-t border-slate-100" />
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onDelete()
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              Hapus
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export function SuratPengantarDetailModal({
  data,
  onClose,
}: {
  data: SuratPengantar | null
  onClose: () => void
}) {
  if (!data) return null

  const row = data as SuratPengantar & {
    arsipUrl?: string | null
    arsipFileName?: string | null
    items?: Array<{
      id?: string
      naskah: string
      banyaknya: string
      keterangan?: string | null
    }>
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Detail Surat Pengantar
            </h2>
            <p className="text-sm text-slate-500">{data.nomorSurat}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Tujuan</p>
            <p className="mt-0.5 font-medium text-slate-900">{data.tujuan}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Tanggal Surat</p>
            <p className="mt-0.5 font-medium text-slate-900">
              {data.tempatSurat}, {data.tanggalSurat}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Pengirim</p>
            <p className="mt-0.5 font-medium text-slate-900">
              {data.pengirimNama}
            </p>
            <p className="text-xs text-slate-500">{data.pengirimJabatan}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Penerima</p>
            <p className="mt-0.5 font-medium text-slate-900">
              {data.penerimaNama}
            </p>
            <p className="text-xs text-slate-500">{data.penerimaJabatan}</p>
          </div>
        </div>

        {Array.isArray(row.items) && row.items.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Daftar Naskah / Barang
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2">No</th>
                    <th className="px-3 py-2">Naskah</th>
                    <th className="px-3 py-2">Banyaknya</th>
                    <th className="px-3 py-2">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {row.items.map((it, idx) => (
                    <tr key={it.id || idx}>
                      <td className="px-3 py-2 text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-2 text-slate-900">{it.naskah}</td>
                      <td className="px-3 py-2 text-slate-700">
                        {it.banyaknya}
                      </td>
                      <td className="px-3 py-2 text-slate-500">
                        {it.keterangan || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {row.arsipUrl && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm">
            <span className="text-emerald-800">Arsip terlampir: </span>
            <a
              href={row.arsipUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-emerald-700 underline"
            >
              {row.arsipFileName || 'Buka file arsip'}
            </a>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Tutup
          </Button>
        </div>
      </div>
    </div>
  )
}

export function DeleteSuratPengantarModal({
  open,
  nomorSurat,
  loading,
  onCancel,
  onConfirm,
}: {
  open: boolean
  nomorSurat: string
  loading: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">
          Hapus Surat Pengantar?
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Dokumen <span className="font-medium text-slate-900">{nomorSurat}</span>{' '}
          akan dihapus permanen dari database.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={onCancel}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={loading}
            onClick={onConfirm}
          >
            {loading ? 'Menghapus...' : 'Hapus'}
          </Button>
        </div>
      </div>
    </div>
  )
}
