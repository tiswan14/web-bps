'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  FileDown,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { SuratPengantarModal } from './components/surat-pengantar-modal'
import type { SuratPengantar } from './types'

interface StatusModalState {
  open: boolean
  type: 'success' | 'error'
  title: string
  description: string
}

export function SuratPengantarPage() {
  const [data, setData] = useState<SuratPengantar[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<SuratPengantar | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<SuratPengantar | null>(null)
  const [statusModal, setStatusModal] = useState<StatusModalState>({
    open: false,
    type: 'success',
    title: '',
    description: '',
  })

  const showStatus = (
    type: 'success' | 'error',
    title: string,
    description: string
  ) => {
    setStatusModal({ open: true, type, title, description })
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/surat-pengantar')
      if (!res.ok) throw new Error('Gagal memuat data')
      const json: SuratPengantar[] = await res.json()
      setData(json)
    } catch (err) {
      console.error(err)
      showStatus(
        'error',
        'Gagal Memuat Data',
        'Tidak dapat mengambil data Surat Pengantar dari database.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const filteredData = useMemo(() => {
    const q = search.toLowerCase()
    return data.filter(
      (item) =>
        item.nomorSurat.toLowerCase().includes(q) ||
        item.tujuan.toLowerCase().includes(q) ||
        item.penerimaNama.toLowerCase().includes(q) ||
        item.items.some((i) => i.naskah.toLowerCase().includes(q))
    )
  }, [data, search])

  const handleSave = async (item: SuratPengantar) => {
    const isEdit = Boolean(editingItem)
    try {
      const url = isEdit
        ? `/api/surat-pengantar/${item.id}`
        : '/api/surat-pengantar'
      const method = isEdit ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      })

      if (!res.ok) {
        showStatus(
          'error',
          isEdit ? 'Gagal Memperbarui' : 'Gagal Menambahkan',
          'Pastikan nomor surat tidak duplikat dan semua data sudah benar.'
        )
        return
      }

      const saved: SuratPengantar = await res.json()
      setData((prev) => {
        if (isEdit) return prev.map((row) => (row.id === saved.id ? saved : row))
        return [saved, ...prev]
      })
      setEditingItem(null)

      showStatus(
        'success',
        isEdit ? 'Berhasil Diperbarui' : 'Berhasil Ditambahkan',
        `Surat Pengantar nomor ${saved.nomorSurat} telah berhasil ${
          isEdit ? 'diperbarui' : 'ditambahkan'
        } ke database.`
      )
    } catch {
      showStatus(
        'error',
        'Terjadi Kesalahan',
        'Gagal menyimpan data ke database. Silakan coba lagi.'
      )
    }
  }

  const handleEdit = (item: SuratPengantar) => {
    setEditingItem(item)
    setModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const target = deleteTarget
    setDeleting(true)
    try {
      const res = await fetch(`/api/surat-pengantar/${target.id}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        showStatus(
          'error',
          'Gagal Menghapus',
          `Surat Pengantar nomor ${target.nomorSurat} gagal dihapus.`
        )
        return
      }
      setData((prev) => prev.filter((item) => item.id !== target.id))
      setDeleteTarget(null)
      showStatus(
        'success',
        'Berhasil Dihapus',
        `Surat Pengantar nomor ${target.nomorSurat} telah berhasil dihapus dari database.`
      )
    } catch {
      showStatus(
        'error',
        'Terjadi Kesalahan',
        'Gagal menghapus data dari database.'
      )
    } finally {
      setDeleting(false)
    }
  }

  const handleDownload = async (item: SuratPengantar) => {
    setDownloadingId(item.id)
    try {
      const res = await fetch('/api/surat-pengantar/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      })
      if (!res.ok) {
        showStatus(
          'error',
          'Gagal Mengunduh',
          'Dokumen Surat Pengantar tidak dapat dibuat. Pastikan template tersedia.'
        )
        return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Surat-Pengantar-${item.nomorSurat.replace(/[/\\?%*:|"<>]/g, '-')}.docx`
      a.click()
      URL.revokeObjectURL(url)

      showStatus(
        'success',
        'Berhasil Diunduh',
        `Dokumen Surat Pengantar nomor ${item.nomorSurat} berhasil diunduh.`
      )
    } catch {
      showStatus(
        'error',
        'Terjadi Kesalahan',
        'Gagal mengunduh dokumen. Silakan coba lagi.'
      )
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Surat Pengantar</h1>
          <p className="text-sm text-muted-foreground">
            Kelola naskah dinas surat pengantar pengiriman dokumen/barang BPS.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingItem(null)
            setModalOpen(true)
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Buat Surat Pengantar
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base">Daftar Surat Pengantar</CardTitle>
              <CardDescription>
                Total {filteredData.length} dokumen tercatat
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari nomor, tujuan, atau naskah..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nomor Surat</TableHead>
                  <TableHead>Tujuan (Yth.)</TableHead>
                  <TableHead>Jumlah Naskah</TableHead>
                  <TableHead>Pengirim</TableHead>
                  <TableHead>Tanggal Surat</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-24 text-center text-muted-foreground"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Memuat data...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredData.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-24 text-center text-muted-foreground"
                    >
                      Belum ada data surat pengantar.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        {item.nomorSurat}
                      </TableCell>
                      <TableCell>{item.tujuan}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {item.items.length} baris
                        </Badge>
                      </TableCell>
                      <TableCell>{item.pengirimNama}</TableCell>
                      <TableCell>{item.tanggalSurat}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Unduh DOCX"
                            disabled={downloadingId === item.id}
                            onClick={() => handleDownload(item)}
                          >
                            {downloadingId === item.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <FileDown className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Edit"
                            onClick={() => handleEdit(item)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            title="Hapus"
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <SuratPengantarModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialData={editingItem}
        onSubmit={handleSave}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Hapus Surat Pengantar?</DialogTitle>
            <DialogDescription>
              Anda yakin ingin menghapus Surat Pengantar nomor{' '}
              <span className="font-medium text-foreground">
                {deleteTarget?.nomorSurat}
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                'Hapus'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={statusModal.open}
        onOpenChange={(open) => setStatusModal((prev) => ({ ...prev, open }))}
      >
        <DialogContent className="sm:max-w-sm text-center">
          <div className="flex flex-col items-center gap-3 py-2">
            {statusModal.type === 'success' ? (
              <div className="flex size-12 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                <CheckCircle2 className="size-6" />
              </div>
            ) : (
              <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="size-6" />
              </div>
            )}
            <DialogHeader className="items-center space-y-1">
              <DialogTitle>{statusModal.title}</DialogTitle>
              <DialogDescription className="text-center">
                {statusModal.description}
              </DialogDescription>
            </DialogHeader>
          </div>
          <DialogFooter className="sm:justify-center">
            <Button
              className="min-w-28"
              onClick={() =>
                setStatusModal((prev) => ({ ...prev, open: false }))
              }
            >
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
