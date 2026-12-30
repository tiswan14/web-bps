'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FileText,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react'

export interface SuratKeteranganDetailData {
  id: string
  nomorSurat: string
  jenis?: string
  pejabatNama?: string
  pejabatNip?: string
  pejabatJabatan?: string
  hariPeristiwa?: string | null
  tanggalPeristiwa?: string | null
  isiKeterangan?: string
  tempatSurat?: string
  tanggalSurat?: string
  status?: string
  daftarOrang?: Array<{
    nama: string
    nip?: string
    pangkatGolongan?: string
    jabatan?: string
  }>
}

export function TopRightToast({
  message,
  onClose,
}: {
  message: string | null
  onClose: () => void
}) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    queueMicrotask(() => {
      setMounted(true)
    })
  }, [])

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onClose, 3500)
    return () => clearTimeout(timer)
  }, [message, onClose])

  if (!mounted || !message) return null

  return createPortal(
    <div className="fixed top-4 right-4 z-[100] max-w-sm">
      <div className="relative flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-[#e9f9ef] px-5 py-3.5 text-sm font-medium text-emerald-900 shadow-lg">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full border border-emerald-300 bg-[#e9f9ef] text-emerald-700 hover:bg-emerald-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
        <span>{message}</span>
      </div>
    </div>,
    document.body
  )
}

export function SuratKeteranganRowActions({
  onDetail,
  onEdit,
  onDelete,
}: {
  onDetail: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 })
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    queueMicrotask(() => {
      setMounted(true)
    })
  }, [])

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const menuWidth = 192
    setCoords({
      top: rect.bottom + 6,
      left: Math.max(12, rect.right - menuWidth),
    })
    setOpen((prev) => !prev)
  }

  return (
    <>
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Aksi"
        className="inline-flex h-8 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
      >
        •••
      </button>

      {mounted &&
        open &&
        createPortal(
          <>
            <div className="fixed inset-0 z-[80]" onClick={() => setOpen(false)} />
            <div
              style={{ top: coords.top, left: coords.left }}
              className="fixed z-[90] w-48 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl"
            >
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  onDetail()
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                <Eye className="h-4 w-4 text-slate-700" />
                <span>Lihat detail</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  onEdit()
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                <Pencil className="h-4 w-4 text-slate-700" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  onDelete()
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 text-red-600" />
                <span>Hapus</span>
              </button>
            </div>
          </>,
          document.body
        )}
    </>
  )
}

export function SuratKeteranganDetailModal({
  data,
  onClose,
}: {
  data: SuratKeteranganDetailData | null
  onClose: () => void
}) {
  if (!data) return null

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Detail Surat</h3>
              <p className="font-mono text-xs text-slate-500">{data.nomorSurat}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5 text-sm">
          <div className="grid grid-cols-1 gap-4 border-b border-slate-100 pb-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Jenis Keterangan</p>
                <p className="font-semibold text-slate-800">{data.jenis || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Upload className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Tempat & Tanggal</p>
                <p className="font-semibold text-slate-800">
                  {[data.tempatSurat, data.tanggalSurat].filter(Boolean).join(', ') || '-'}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-400">Pejabat Penandatangan</p>
              <p className="font-semibold text-slate-800">{data.pejabatNama || '-'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Jabatan</p>
              <p className="font-semibold text-slate-800">{data.pejabatJabatan || '-'}</p>
            </div>
          </div>

          <div className="whitespace-pre-line text-slate-700">
            {data.isiKeterangan || '-'}
          </div>

          {data.daftarOrang && data.daftarOrang.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs font-semibold text-slate-700">Daftar Pihak Terkait</p>
              <div className="space-y-1 text-slate-600">
                {data.daftarOrang.map((org, idx) => (
                  <p key={`${org.nama}-${idx}`}>
                    {idx + 1}. {org.nama}
                    {org.jabatan ? ` — ${org.jabatan}` : ''}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function DeleteSuratKeteranganModal({
  open,
  nomorSurat,
  loading,
  onCancel,
  onConfirm,
}: {
  open: boolean
  nomorSurat: string
  loading?: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900">Hapus surat keterangan ini?</h3>
        <p className="mt-1 text-sm text-slate-500">Data akan dihapus permanen.</p>

        <div className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-sm font-medium text-slate-800">
          {nomorSurat}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            <span>{loading ? 'Menghapus...' : 'Hapus'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
