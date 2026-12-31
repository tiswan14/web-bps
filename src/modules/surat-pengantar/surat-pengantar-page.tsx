"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  FileCheck2,
  FileText,
  Loader2,
  Plus,
  Search,
  Send,
  Upload,
} from "lucide-react";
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
import { SuratPengantarModal } from "./components/surat-pengantar-modal";
import {
  DeleteSuratPengantarModal,
  SuratPengantarDetailModal,
  SuratPengantarRowActions,
  TopRightToast,
} from "./components/surat-pengantar-ui";
import type { SuratPengantar } from "./types";

export function SuratPengantarPage() {
  const [data, setData] = useState<SuratPengantar[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SuratPengantar | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<SuratPengantar | null>(null);
  const [deleteItem, setDeleteItem] = useState<SuratPengantar | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingUploadItemRef = useRef<SuratPengantar | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/surat-pengantar");
      if (!res.ok) throw new Error("Gagal memuat data");
      const json: SuratPengantar[] = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
      alert("Gagal memuat data surat pengantar dari server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const stats = useMemo(() => {
    const total = data.length;
    const diarsipkan = data.filter((item) => {
      const row = item as SuratPengantar & {
        arsipPathname?: string | null;
        arsipUrl?: string | null;
      };
      return Boolean(row.arsipPathname || row.arsipUrl);
    }).length;
    const draft = total - diarsipkan;
    return { total, diarsipkan, draft };
  }, [data]);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data;
    return data.filter(
      (item) =>
        item.nomorSurat.toLowerCase().includes(q) ||
        item.tujuan.toLowerCase().includes(q) ||
        item.penerimaNama.toLowerCase().includes(q) ||
        item.pengirimNama.toLowerCase().includes(q),
    );
  }, [data, search]);

  const handleSave = async (item: SuratPengantar) => {
    const isEdit = Boolean(editingItem);
    try {
      const url = isEdit
        ? `/api/surat-pengantar/${editingItem!.id}`
        : "/api/surat-pengantar";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        alert(err?.message || "Gagal menyimpan surat pengantar.");
        return;
      }

      const saved: SuratPengantar = await res.json();
      setData((prev) => {
        if (isEdit)
          return prev.map((row) => (row.id === saved.id ? saved : row));
        return [saved, ...prev];
      });
      setEditingItem(null);
      setToastMessage(
        isEdit ? "Surat pengantar diperbarui." : "Surat pengantar disimpan.",
      );
    } catch {
      alert("Terjadi kesalahan saat menghubungi server.");
    }
  };

  const triggerUploadArsip = (item: SuratPengantar) => {
    pendingUploadItemRef.current = item;
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleArsipFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    const targetItem = pendingUploadItemRef.current;
    pendingUploadItemRef.current = null;
    if (!file || !targetItem) return;

    setUploadingId(targetItem.id);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`/api/surat-pengantar/${targetItem.id}/arsip`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        alert(err?.message || "Gagal mengunggah file arsip.");
        return;
      }

      await fetchData();
      setToastMessage("Arsip surat pengantar berhasil diunggah.");
    } catch {
      alert("Terjadi kesalahan saat mengunggah arsip.");
    } finally {
      setUploadingId(null);
    }
  };

  const handleDownload = async (item: SuratPengantar) => {
    setDownloadingId(item.id);
    try {
      const res = await fetch("/api/surat-pengantar/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });

      if (!res.ok) {
        alert(
          "Gagal mengunduh dokumen. Pastikan file template .docx sudah ada di src/modules/surat-pengantar/templates/.",
        );
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Surat-Pengantar-${item.nomorSurat.replace(/[/\\?%*:|"<>]/g, "-")}.docx`;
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
      const res = await fetch(`/api/surat-pengantar/${deleteItem.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus surat pengantar");
      setData((prev) => prev.filter((item) => item.id !== deleteItem.id));
      setDeleteItem(null);
      setToastMessage("Surat pengantar dihapus.");
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus surat pengantar.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-5 py-5 text-slate-900 dark:text-slate-100 sm:px-7 sm:py-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={handleArsipFileChange}
      />

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200/80 bg-blue-50 text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400">
            <Send className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Surat Pengantar
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Kelola naskah dinas surat pengantar dan daftar lampiran.
            </p>
          </div>
        </div>
        <Button
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="rounded-xl bg-blue-600 px-4 text-white hover:bg-blue-700 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Buat Surat
        </Button>
      </div>

      {/* Statistik tipis */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4 dark:border-slate-800/90 dark:bg-[#0b1324]">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Total Surat
            </p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
              {stats.total}
            </p>
          </div>
          <FileText className="h-5 w-5 text-blue-500 dark:text-blue-400" />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4 dark:border-slate-800/90 dark:bg-[#0b1324]">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Diarsipkan
            </p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
              {stats.diarsipkan}
            </p>
          </div>
          <FileCheck2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4 dark:border-slate-800/90 dark:bg-[#0b1324]">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Draft</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
              {stats.draft}
            </p>
          </div>
          <Send className="h-5 w-5 text-amber-500 dark:text-amber-400" />
        </div>
      </div>

      {/* Pencarian + Tabel */}
      <Card className="rounded-2xl border-slate-200/80 bg-white shadow-none dark:border-slate-800/90 dark:bg-[#0b1324]">
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Daftar Surat Pengantar ({filteredData.length})
            </p>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Cari nomor, tujuan, penerima..."
                className="rounded-xl border-slate-200 bg-white pl-9 text-slate-900 dark:border-slate-800 dark:bg-[#0d182d] dark:text-slate-100 dark:placeholder:text-slate-500"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800/90">
            <Table className="bg-transparent">
              <TableHeader className="bg-slate-50/70 dark:bg-[#101c33]">
                <TableRow className="border-slate-200/80 dark:border-slate-800/90">
                  <TableHead className="w-12 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    NO
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    NOMOR SURAT
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    TUJUAN
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    PENERIMA
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    TANGGAL
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    STATUS
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    ARSIP
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    DOKUMEN
                  </TableHead>
                  <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    AKSI
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="h-24 text-center text-slate-500 dark:text-slate-400"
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
                      className="h-24 text-center text-slate-500 dark:text-slate-400"
                    >
                      Belum ada data surat pengantar.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.map((item, index) => {
                    const row = item as SuratPengantar & {
                      arsipPathname?: string | null;
                      arsipUrl?: string | null;
                      arsipFileName?: string | null;
                    };
                    const hasArsip = Boolean(row.arsipPathname || row.arsipUrl);

                    return (
                      <TableRow
                        key={item.id}
                        className="border-slate-200/70 hover:bg-slate-50/70 dark:border-slate-800/80 dark:hover:bg-[#111e38]"
                      >
                        <TableCell className="text-slate-500 dark:text-slate-400">
                          {index + 1}
                        </TableCell>
                        <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                          {item.nomorSurat}
                        </TableCell>
                        <TableCell className="text-slate-700 dark:text-slate-300">
                          {item.tujuan}
                        </TableCell>
                        <TableCell className="text-slate-700 dark:text-slate-300">
                          <div>{item.penerimaNama}</div>
                          <div className="text-xs text-slate-400 dark:text-slate-400">
                            {item.penerimaJabatan}
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-600 dark:text-slate-300">
                          {item.tanggalSurat}
                        </TableCell>
                        <TableCell>
                          {hasArsip ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                              <FileCheck2 className="h-3.5 w-3.5" />
                              Diarsipkan
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                              <FileText className="h-3.5 w-3.5" />
                              Draft
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {hasArsip && row.arsipUrl ? (
                            <a
                              href={row.arsipUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
                            >
                              <FileCheck2 className="h-3.5 w-3.5" />
                              Arsip
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled={uploadingId === item.id}
                              onClick={() => triggerUploadArsip(item)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-blue-300 bg-white px-3 py-1 text-xs font-medium text-slate-900 hover:bg-blue-50/60 disabled:opacity-60 dark:border-blue-500/40 dark:bg-[#0d182d] dark:text-slate-100 dark:hover:bg-blue-500/10"
                            >
                              {uploadingId === item.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                              ) : (
                                <Upload className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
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
                            className="h-8 rounded-full border-blue-200 bg-blue-50/70 px-3 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/20"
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
                          <SuratPengantarRowActions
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

      <SuratPengantarModal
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

      <SuratPengantarDetailModal
        data={detailItem}
        onClose={() => setDetailItem(null)}
      />

      <DeleteSuratPengantarModal
        open={Boolean(deleteItem)}
        nomorSurat={deleteItem?.nomorSurat ?? ""}
        loading={deleting}
        onCancel={() => setDeleteItem(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
