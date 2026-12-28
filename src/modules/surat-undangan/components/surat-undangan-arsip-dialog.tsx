"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Archive,
  BadgeCheck,
  CalendarDays,
  Clock,
  CloudUpload,
  Download,
  Eye,
  FileText,
  LoaderCircle,
  Trash2,
  TriangleAlert,
  Upload,
  User,
  X,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type ArsipItem = {
  id: string;
  jenis: "INTERNAL" | "EKSTERNAL";
  nomorSurat: string;
  namaAcara: string;
  kepada: string;
  tanggalAcara: string;
  status: "DRAFT" | "DIARSIPKAN";
  arsipNamaFile: string | null;
  arsipTipeFile: string | null;
  arsipUkuran: number | null;
  arsipDiunggahPada: string | null;
};

type Props = {
  open: boolean;
  item: ArsipItem | null;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
};

const MAX_FILE_SIZE = 4 * 1024 * 1024;

const tanggalFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const waktuFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

const arsipUrl = (id: string, download = false) =>
  `/api/surat-undangan/${id}/arsip${download ? "?download=1" : ""}`;

function formatTanggal(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : tanggalFormatter.format(date);
}

function formatWaktu(value: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : `${waktuFormatter.format(date)} WIB`;
}

function formatUkuran(value: number | null) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes <= 0) return "-";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validateFile(file: File): string | null {
  if (file.type !== "application/pdf") return "File harus berformat PDF.";
  if (file.size === 0) return "File kosong.";
  if (file.size > MAX_FILE_SIZE) return "Ukuran file maksimal 4 MB.";
  return null;
}

function Heading({
  Icon,
  title,
  description,
  badge,
}: {
  Icon: LucideIcon;
  title: string;
  description: string;
  badge: React.ReactNode;
}) {
  return (
    <DialogHeader className="border-b bg-primary/5 px-6 py-5 pr-12">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Icon className="size-5" />
          </div>
          <div className="min-w-0 space-y-1">
            <DialogTitle className="text-lg tracking-tight">{title}</DialogTitle>
            <DialogDescription className="text-xs">{description}</DialogDescription>
          </div>
        </div>
        {badge}
      </div>
    </DialogHeader>
  );
}

function Ringkasan({ item }: { item: ArsipItem }) {
  return (
    <div className="space-y-3 rounded-xl border bg-muted/30 p-4">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">
          Surat undangan {item.jenis === "INTERNAL" ? "internal" : "eksternal"}
        </p>
        <p className="mt-0.5 break-all font-mono text-sm font-semibold">{item.nomorSurat}</p>
        <p className="mt-1 text-sm text-muted-foreground">{item.namaAcara}</p>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t pt-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <User className="size-3.5" />
          {item.kepada}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5" />
          {formatTanggal(item.tanggalAcara)}
        </span>
      </div>
    </div>
  );
}

function BarisFile({ nama, ukuran, aksi }: { nama: string; ukuran: number | null; aksi?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card p-4">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <FileText className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold" title={nama}>{nama}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">PDF · {formatUkuran(ukuran)}</p>
      </div>
      {aksi}
    </div>
  );
}

function ArsipDetail({
  item,
  busy,
  onBusyChange,
  onDone,
}: {
  item: ArsipItem;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  onDone: () => void;
}) {
  const [konfirmasi, setKonfirmasi] = React.useState(false);
  const [mengunduh, setMengunduh] = React.useState(false);
  const namaFile = item.arsipNamaFile ?? "arsip.pdf";

  const unduh = async () => {
    setMengunduh(true);
    try {
      const res = await fetch(arsipUrl(item.id, true), { credentials: "include" });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Gagal mengunduh arsip.");
      }
      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = namaFile;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal mengunduh arsip.");
    } finally {
      setMengunduh(false);
    }
  };

  const hapus = async () => {
    onBusyChange(true);
    try {
      const res = await fetch(arsipUrl(item.id), { method: "DELETE", credentials: "include" });
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.error?.message ?? "Gagal menghapus arsip.");
      toast.success("Arsip surat undangan berhasil dihapus.");
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal menghapus arsip.");
      setKonfirmasi(false);
    } finally {
      onBusyChange(false);
    }
  };

  return (
    <>
      <Heading
        Icon={Archive}
        title="Detail Arsip"
        description="Scan surat undangan yang sudah ditandatangani"
        badge={
          <Badge className="shrink-0 gap-1.5 px-3 py-1">
            <BadgeCheck className="size-3.5" />
            Diarsipkan
          </Badge>
        }
      />

      <div className="space-y-4 px-6 py-5">
        <Ringkasan item={item} />
        <BarisFile nama={namaFile} ukuran={item.arsipUkuran} />
        <iframe src={arsipUrl(item.id)} title="Preview arsip" className="h-[50vh] w-full rounded-xl border bg-muted" />
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="size-3.5 shrink-0" />
          Diunggah {formatWaktu(item.arsipDiunggahPada)}
        </p>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t bg-muted/30 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        {konfirmasi ? (
          <>
            <p className="flex items-start gap-2 text-sm text-destructive sm:max-w-[55%]">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              <span>Hapus arsip? File dihapus permanen dan status kembali menjadi draft.</span>
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button variant="outline" className="cursor-pointer" disabled={busy} onClick={() => setKonfirmasi(false)}>
                Batal
              </Button>
              <Button variant="destructive" className="cursor-pointer" disabled={busy} onClick={hapus}>
                {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                Ya, hapus arsip
              </Button>
            </div>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              className="cursor-pointer text-destructive hover:text-destructive"
              disabled={busy || mengunduh}
              onClick={() => setKonfirmasi(true)}
            >
              <Trash2 className="size-4" />
              Hapus Arsip
            </Button>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button
                variant="outline"
                className="cursor-pointer"
                onClick={() => window.open(arsipUrl(item.id), "_blank", "noopener,noreferrer")}
              >
                <Eye className="size-4" />
                Buka PDF
              </Button>
              <Button className="cursor-pointer" disabled={mengunduh} onClick={unduh}>
                {mengunduh ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />}
                Unduh Arsip
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function ArsipUpload({
  item,
  busy,
  onBusyChange,
  onCancel,
  onDone,
}: {
  item: ArsipItem;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  onCancel: () => void;
  onDone: () => void;
}) {
  const [file, setFile] = React.useState<File | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [dragging, setDragging] = React.useState(false);

  const pilih = (files: FileList | null) => {
    const dipilih = files?.[0];
    if (!dipilih) return;
    const pesan = validateFile(dipilih);
    if (pesan) {
      setFile(null);
      setError(pesan);
      return;
    }
    setFile(dipilih);
    setError(null);
  };

  const kirim = async () => {
    if (!file) {
      setError("Pilih file scan terlebih dahulu.");
      return;
    }
    const formData = new FormData();
    formData.set("file", file);
    onBusyChange(true);
    try {
      const res = await fetch(arsipUrl(item.id), { method: "POST", body: formData, credentials: "include" });
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.error?.message ?? "Gagal mengunggah arsip.");
      toast.success("Arsip surat undangan berhasil diunggah.");
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengunggah arsip.");
    } finally {
      onBusyChange(false);
    }
  };

  return (
    <>
      <Heading
        Icon={Upload}
        title="Arsipkan Surat"
        description="Unggah scan surat undangan yang sudah ditandatangani (PDF)"
        badge={
          <Badge variant="secondary" className="shrink-0 px-3 py-1">
            Draft
          </Badge>
        }
      />

      <div className="space-y-4 px-6 py-5">
        <Ringkasan item={item} />

        {file ? (
          <BarisFile
            nama={file.name}
            ukuran={file.size}
            aksi={
              <Button
                variant="ghost"
                size="icon"
                className="cursor-pointer"
                aria-label="Hapus file terpilih"
                disabled={busy}
                onClick={() => setFile(null)}
              >
                <X className="size-4" />
              </Button>
            }
          />
        ) : (
          <label
            onDragOver={(e: React.DragEvent<HTMLLabelElement>) => {
              e.preventDefault();
              if (!busy) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e: React.DragEvent<HTMLLabelElement>) => {
              e.preventDefault();
              setDragging(false);
              if (!busy) pilih(e.dataTransfer.files);
            }}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
              dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/40",
            )}
          >
            <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CloudUpload className="size-5" />
            </div>
            <p className="text-sm font-medium">
              Seret scan surat yang sudah ditandatangani ke sini atau{" "}
              <span className="text-primary">pilih file</span>
            </p>
            <p className="text-xs text-muted-foreground">Hanya PDF · maksimal 4 MB</p>
            <input
              type="file"
              accept="application/pdf,.pdf"
              disabled={busy}
              className="sr-only"
              onChange={(e) => {
                pilih(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        )}

        {error && (
          <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
            <TriangleAlert className="size-4 shrink-0" />
            {error}
          </p>
        )}

        <p className="text-xs text-muted-foreground">
          Setelah diunggah, status surat menjadi Diarsipkan dan surat tidak dapat diedit lagi.
        </p>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t bg-muted/30 px-6 py-4 sm:flex-row sm:justify-end">
        <Button variant="outline" className="cursor-pointer" disabled={busy} onClick={onCancel}>
          Batal
        </Button>
        <Button className="cursor-pointer" disabled={!file || busy} onClick={kirim}>
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
          {busy ? "Mengunggah..." : "Unggah Arsip"}
        </Button>
      </div>
    </>
  );
}

export function SuratUndanganArsipDialog({ open, item, onOpenChange, onSuccess }: Props) {
  const [busy, setBusy] = React.useState(false);

  if (!item) return null;

  const selesai = () => {
    onSuccess?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className="max-h-[92vh] w-full gap-0 sm:max-w-3xl overflow-y-auto p-0">
        {item.arsipNamaFile ? (
          <ArsipDetail key={item.arsipDiunggahPada} item={item} busy={busy} onBusyChange={setBusy} onDone={selesai} />
        ) : (
          <ArsipUpload
            key={item.id}
            item={item}
            busy={busy}
            onBusyChange={setBusy}
            onCancel={() => onOpenChange(false)}
            onDone={selesai}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
