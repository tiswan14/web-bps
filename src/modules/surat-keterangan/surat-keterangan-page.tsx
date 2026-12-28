'use client'

import { useEffect, useMemo, useState } from 'react'
import { FileCheck2, FileText, Loader2, Plus, Search } from 'lucide-react'
import { ArsipRowAction } from '@/modules/surat-keterangan/components/arsip-row-action'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { SuratKeteranganModal } from './components/surat-keterangan-modal'
import type { SuratKeterangan } from './types'

export function SuratKeteranganPage() {
  const [data, setData] = useState<SuratKeterangan[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<SuratKeterangan | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/surat-keterangan')
      if (!res.ok) throw new Error('Gagal memuat data')
      const json: SuratKeterangan[] = await res.json()
      setData(json)
    } catch (err) {
      console.error(err)
      alert('Gagal memuat data surat keterangan dari server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filteredData = useMemo(() => {
    const q = search.toLowerCase()
    return data.filter(
      (item) =>
        item.nomorSurat.toLowerCase().includes(q) ||
        item.isiKeterangan.toLowerCase().includes(q) ||
        item.daftarOrang.some((o) => o.nama.toLowerCase().includes(q))
    )
  }, [data, search])

  const handleSave = async (item: SuratKeterangan) => {
    const isEdit = Boolean(editingItem)
    try {
      const url = isEdit
        ? `/api/surat-keterangan/${editingItem!.id}`
        : '/api/surat-keterangan'
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => null)
        alert(err?.message || 'Gagal menyimpan surat keterangan.')
        return
      }

      const saved: SuratKeterangan = await res.json()
      setData((prev) => {
        if (isEdit) return prev.map((row) => (row.id === saved.id ? saved : row))
        return [saved, ...prev]
      })
      setEditingItem(null)
    } catch {
      alert('Terjadi kesalahan saat menghubungi server.')
    }
  }

  const handleEdit = (item: SuratKeterangan) => {
    setEditingItem(item)
    setModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus surat keterangan ini dari database?')) return
    try {
      const res = await fetch(`/api/surat-keterangan/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        alert('Gagal menghapus surat keterangan.')
        return
      }
      setData((prev) => prev.filter((item) => item.id !== id))
    } catch {
      alert('Terjadi kesalahan saat menghubungi server.')
    }
  }

  const handleDownload = async (item: SuratKeterangan) => {
    setDownloadingId(item.id)
    try {
      const res = await fetch('/api/surat-keterangan/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      })

      if (!res.ok) {
        alert(
          'Gagal mengunduh dokumen. Pastikan file template .docx sudah ada di src/modules/surat-keterangan/templates/.'
        )
        return
      }

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Surat-Keterangan-${item.nomorSurat.replace(/[/\\?%*:|"<>]/g, '-')}.docx`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('Terjadi kesalahan saat menghubungi server.')
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Surat Keterangan</h1>
          <p className="text-sm text-muted-foreground">
            Kelola naskah dinas surat keterangan sesuai Peraturan BPS Nomor 1
            Tahun 2023.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingItem(null)
            setModalOpen(true)
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Buat Surat Keterangan
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base">Daftar Surat Keterangan</CardTitle>
              <CardDescription>
                Total {filteredData.length} dokumen tercatat
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari nomor atau nama..."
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
                  <TableHead className="w-12">NO.</TableHead>
                  <TableHead>Nomor Surat</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Pihak / Peristiwa</TableHead>
                  <TableHead>Tanggal Surat</TableHead>
                  <TableHead>Status Arsip</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-24 text-center text-muted-foreground"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Memuat data dari database...
                      </span>
                    </TableCell>
                  </TableRow>
                ) : filteredData.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-24 text-center text-muted-foreground"
                    >
                      Belum ada data surat keterangan.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.map((item, index) => {
                    const row = item as SuratKeterangan & {
                      arsipPathname?: string | null
                      arsipUrl?: string | null
                      arsipFileName?: string | null
                    }
                    const hasArsip = Boolean(row.arsipPathname || row.arsipUrl)

                    return (
                      <TableRow key={item.id}>
                        <TableCell className="text-muted-foreground">
                          {index + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          {item.nomorSurat}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              item.jenis === 'SESEORANG' ? 'default' : 'secondary'
                            }
                          >
                            {item.jenis === 'SESEORANG'
                              ? 'Seseorang'
                              : 'Hal / Peristiwa'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {item.jenis === 'SESEORANG' ? (
                            <div className="text-sm">
                              {item.daftarOrang[0]?.nama}
                              {item.daftarOrang.length > 1 && (
                                <span className="ml-1.5 text-xs text-muted-foreground">
                                  (+{item.daftarOrang.length - 1} orang)
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              {item.hariPeristiwa}, {item.tanggalPeristiwa}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>{item.tanggalSurat}</TableCell>
                        <TableCell>
                          {hasArsip ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                              <FileCheck2 className="h-3.5 w-3.5" />
                              Diarsipkan
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                              <FileText className="h-3.5 w-3.5" />
                              Draft
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <ArsipRowAction
                            id={row.id}
                            hasArsip={hasArsip}
                            fileName={row.arsipFileName}
                            downloading={downloadingId === item.id}
                            onDownload={() => handleDownload(item)}
                            onEdit={() => handleEdit(item)}
                            onDelete={() => handleDelete(item.id)}
                            onSuccess={fetchData}
                          />
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <SuratKeteranganModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialData={editingItem}
        onSubmit={handleSave}
      />
    </div>
  )
}
