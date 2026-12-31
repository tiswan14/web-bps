"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Download,
  FileCheck2,
  FileText,
  Loader2,
  Plus,
  Search,
  Upload,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SuratKeteranganModal } from "./components/surat-keterangan-modal";
import {
  DeleteSuratKeteranganModal,
  SuratKeteranganDetailModal,
  SuratKeteranganRowActions,
  TopRightToast,
} from "./components/surat-keterangan-ui";
import type { SuratKeterangan } from "./types";

type FilterJenis = "ALL" | "SESEORANG" | "PERISTIWA";

interface SuratKeteranganRow extends SuratKeterangan {
  arsipPathname?: string | null;
  arsipUrl?: string | null;
  arsipFileName?: string | null;
}

export function SuratKeteranganPage() {
  const [data, setData] = useState<SuratKeteranganRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterJenis, setFilterJenis] = useState<FilterJenis>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SuratKeterangan | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<SuratKeteranganRow | null>(null);
  const [deleteItem, setDeleteItem] = useState<SuratKeteranganRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingUploadItemRef = useRef<SuratKeteranganRow | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/surat-keterangan");
      if (!res.ok) throw new Error("Gagal memuat data");
      const json: SuratKeteranganRow[] = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
      alert("Gagal memuat data surat keterangan dari server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const stats = useMemo(() => {
    const total = data.length;
    const perorangan = data.filter((item) => item.jenis === "SESEORANG").length;
    const peristiwa = data.filter((item) => item.jenis !== "SESEORANG").length;
    return { total, perorangan, peristiwa };
  }, [data]);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((item) => {
      const matchJenis =
        filterJenis === "ALL"
          ? true
          : filterJenis === "SESEORANG"
            ? item.jenis === "SESEORANG"
            : item.jenis !== "SESEORANG";

      if (!matchJenis) return false;
      if (!q) return true;

      return (
        item.nomorSurat.toLowerCase().includes(q) ||
        item.isiKeterangan.toLowerCase().includes(q) ||
        item.pejabatNama.toLowerCase().includes(q) ||
        item.daftarOrang.some((o) => o.nama.toLowerCase().includes(q))
      );
    });
  }, [data, search, filterJenis]);

  const handleSave = async (item: SuratKeterangan) => {
    const isEdit = Boolean(editingItem);
    try {
      const url = isEdit
        ? `/api/surat-keterangan/${editingItem!.id}`
        : "/api/surat-keterangan";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        alert(err?.message || "Gagal menyimpan surat keterangan.");
        return;
      }

      const saved: SuratKeteranganRow = await res.json();
      setData((prev) => {
        if (isEdit)
          return prev.map((row) => (row.id === saved.id ? saved : row));
        return [saved, ...prev];
      });
      setEditingItem(null);
      setToastMessage(
        isEdit ? "Surat keterangan diperbarui." : "Surat keterangan disimpan.",
      );
    } catch {
      alert("Terjadi kesalahan saat menghubungi server.");
    }
  };

  const handleTriggerUploadArsip = (item: SuratKeteranganRow) => {
    pendingUploadItemRef.current = item;
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleFileChangeArsip = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    const targetItem = pendingUploadItemRef.current;
    pendingUploadItemRef.current = null;
    if (!file || !targetItem) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      alert("Pilih file PDF untuk diunggah ke arsip.");
      return;
    }

    setUploadingId(targetItem.id);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`/api/surat-keterangan/${targetItem.id}/arsip`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        alert(err?.message || "Gagal mengunggah arsip PDF.");
        return;
      }

      const updated = await res.json().catch(() => null);
      setData((prev) =>
        prev.map((row) => {
          if (row.id !== targetItem.id) return row;
          return {
            ...row,
            ...(updated && typeof updated === "object" ? updated : {}),
            arsipPathname:
              updated?.arsipPathname ??
              updated?.pathname ??
              row.arsipPathname ??
              file.name,
            arsipUrl:
              updated?.arsipUrl ??
              updated?.url ??
              `/api/surat-keterangan/${targetItem.id}/arsip`,
            arsipFileName: updated?.arsipFileName ?? file.name,
          };
        }),
      );
      setToastMessage("Arsip PDF surat keterangan berhasil diunggah.");
    } catch {
      alert("Terjadi kesalahan saat mengunggah arsip PDF.");
    } finally {
      setUploadingId(null);
    }
  };

  const handleDownload = async (item: SuratKeterangan) => {
    setDownloadingId(item.id);
    try {
      const res = await fetch("/api/surat-keterangan/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });

      if (!res.ok) {
        alert(
          "Gagal mengunduh dokumen. Pastikan file template .docx sudah ada di src/modules/surat-keterangan/templates/.",
        );
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Surat-Keterangan-${item.nomorSurat.replace(/[/\\?%*:|"<>]/g, "-")}.docx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Terjadi kesalahan saat menghubungi server.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteItem) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/surat-keterangan/${deleteItem.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus surat keterangan");
      setData((prev) => prev.filter((item) => item.id !== deleteItem.id));
      setDeleteItem(null);
      setToastMessage("Surat keterangan dihapus.");
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus surat keterangan.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-5 py-5 sm:px-7 sm:py-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={handleFileChangeArsip}
      />

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Surat Keterangan
            </h1>
            <p className="text-sm text-slate-500">
              Kelola surat keterangan perorangan dan peristiwa.
            </p>
          </div>
        </div>
        <Button
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="rounded-xl bg-blue-600 px-4 text-white hover:bg-blue-700"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Buat Surat
        </Button>
      </div>

      {/* Statistik tipis */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4">
          <div>
            <p className="text-sm text-slate-500">Total Surat</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {stats.total}
            </p>
          </div>
          <FileText className="h-5 w-5 text-blue-500" />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4">
          <div>
            <p className="text-sm text-slate-500">Perorangan</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {stats.perorangan}
            </p>
          </div>
          <Users className="h-5 w-5 text-blue-500" />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4">
          <div>
            <p className="text-sm text-slate-500">Peristiwa</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {stats.peristiwa}
            </p>
          </div>
          <CalendarDays className="h-5 w-5 text-blue-500" />
        </div>
      </div>

      {/* Filter + Tabel */}
      <Card className="rounded-2xl border-slate-200/80 shadow-none">
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex w-fit items-center rounded-xl bg-slate-100/90 p-1">
              <button
                type="button"
                onClick={() => setFilterJenis("ALL")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                  filterJenis === "ALL"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setFilterJenis("SESEORANG")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                  filterJenis === "SESEORANG"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Users className="h-4 w-4" />
                Perorangan
              </button>
              <button
                type="button"
                onClick={() => setFilterJenis("PERISTIWA")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                  filterJenis === "PERISTIWA"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <CalendarDays className="h-4 w-4" />
                Peristiwa
              </button>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Cari nomor, nama, keterangan..."
                className="rounded-xl border-slate-200 pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200/80">
            <Table>
              <TableHeader className="bg-slate-50/70">
                <TableRow>
                  <TableHead className="w-12 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    NO
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    NOMOR SURAT
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    JENIS
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    PEJABAT / PIHAK
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    TANGGAL
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    STATUS
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    ARSIP
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    DOKUMEN
                  </TableHead>
                  <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    AKSI
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="h-24 text-center text-slate-500"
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
                      colSpan={9}
                      className="h-24 text-center text-slate-500"
                    >
                      Belum ada data surat keterangan.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.map((item, index) => {
                    const hasArsip = Boolean(
                      item.arsipPathname || item.arsipUrl,
                    );
                    const arsipHref =
                      item.arsipUrl ||
                      (item.arsipPathname
                        ? `/api/surat-keterangan/${item.id}/arsip`
                        : null);
                    const isUploading = uploadingId === item.id;

                    return (
                      <TableRow key={item.id}>
                        <TableCell className="text-slate-500">
                          {index + 1}
                        </TableCell>
                        <TableCell className="font-medium text-slate-900">
                          {item.nomorSurat}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              item.jenis === "SESEORANG"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {item.jenis === "SESEORANG"
                              ? "Perorangan"
                              : "Peristiwa"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-700">
                          {item.jenis === "SESEORANG" ? (
                            <div>
                              {item.daftarOrang[0]?.nama || item.pejabatNama}
                              {item.daftarOrang.length > 1 && (
                                <span className="ml-1 text-xs text-slate-400">
                                  (+{item.daftarOrang.length - 1})
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-600">
                              {item.hariPeristiwa
                                ? `${item.hariPeristiwa}, ${item.tanggalPeristiwa || ""}`
                                : item.pejabatNama}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {item.tanggalSurat}
                        </TableCell>
                        <TableCell>
                          {hasArsip ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                              <FileCheck2 className="h-3.5 w-3.5" />
                              Diarsipkan
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                              <FileText className="h-3.5 w-3.5" />
                              Draft
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {hasArsip && arsipHref ? (
                            <a
                              href={arsipHref}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                            >
                              <FileCheck2 className="h-3.5 w-3.5" />
                              Arsip
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled={isUploading}
                              onClick={() => handleTriggerUploadArsip(item)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-blue-300 bg-white px-3 py-1 text-xs font-medium text-slate-900 hover:bg-blue-50/60 disabled:opacity-60"
                            >
                              {isUploading ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                              ) : (
                                <Upload className="h-3.5 w-3.5 text-blue-600" />
                              )}
                              Unggah
                            </button>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={downloadingId === item.id}
                            onClick={() => handleDownload(item)}
                            className="h-8 rounded-full border-blue-200 bg-blue-50/70 px-3 text-xs font-medium text-blue-700 hover:bg-blue-100"
                          >
                            {downloadingId === item.id ? (
                              <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Download className="mr-1 h-3.5 w-3.5" />
                            )}
                            Word
                          </Button>
                        </TableCell>
                        <TableCell className="text-right">
                          <SuratKeteranganRowActions
                            onDetail={() => setDetailItem(item)}
                            onEdit={() => {
                              setEditingItem(item);
                              setModalOpen(true);
                            }}
                            onDelete={() => setDeleteItem(item)}
                          />
                        </TableCell>
                      </TableRow>
                    );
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
        nextNomorUrut={data.length + 1}
        onSubmit={handleSave}
      />

      <TopRightToast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />

      <SuratKeteranganDetailModal
        data={detailItem as any}
        onClose={() => setDetailItem(null)}
      />

      <DeleteSuratKeteranganModal
        open={Boolean(deleteItem)}
        nomorSurat={deleteItem?.nomorSurat ?? ""}
        loading={deleting}
        onCancel={() => setDeleteItem(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
