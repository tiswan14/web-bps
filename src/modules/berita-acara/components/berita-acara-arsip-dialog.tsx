"use client";

import { User as IkonOrang } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { Archive, CloudUpload, Download, Eye, FileText, LoaderCircle, Trash2, TriangleAlert, Upload } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Item = {
  id: string;
  nomorSurat: string;
  namaPertama: string;
  namaKedua: string;
  arsipNamaFile: string | null;
  arsipUkuran?: number | null;
};

type Props = { item: Item | null; onClose: () => void; onSuccess: () => void };

function Isi({ item, proses, setProses, onClose, onSuccess }: Props & {
  item: Item; proses: boolean; setProses: (v: boolean) => void;
}) {
  const [file, setFile] = React.useState<File | null>(null);
  const [drag, setDrag] = React.useState(false);
  const [konfirmasi, setKonfirmasi] = React.useState(false);
  const url = `/api/berita-acara/${item.id}/arsip`;
  const ada = !!item.arsipNamaFile;
  const ukuran = file?.size ?? item.arsipUkuran;

  const pilih = (f?: File) => {
    if (!f) return;
    if (f.type !== "application/pdf") return toast.error("File harus PDF.");
    if (f.size > 4 * 1024 * 1024) return toast.error("Ukuran maksimal 4 MB.");
    setFile(f);
  };

  const kirim = async (method: "POST" | "DELETE") => {
    const body = new FormData();
    if (file) body.set("file", file);
    setProses(true);
    try {
      const res = await fetch(url, { method, body: method === "POST" ? body : undefined });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error?.message ?? "Gagal memproses arsip.");
      toast.success(method === "POST" ? "Arsip diunggah." : "Arsip dihapus.");
      onSuccess();
      onClose();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setProses(false);
    }
  };

  const Ikon = ada ? Archive : Upload;

  return (
    <>
      <div className="flex gap-3 border-b bg-primary/5 px-6 py-5 pr-12">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Ikon className="size-5" />
        </div>
        <div className="space-y-1">
          <DialogTitle className="text-lg">{ada ? "Detail Arsip" : "Arsipkan BAST"}</DialogTitle>
          <DialogDescription className="text-xs">Scan BAST yang sudah ditandatangani (PDF)</DialogDescription>
          <Badge variant={ada ? "default" : "secondary"}>{ada ? "Diarsipkan" : "Draft"}</Badge>
        </div>
      </div>

      <div className="grid gap-4 px-6 py-5">
        <div className="space-y-3 rounded-xl border bg-muted/30 p-4">
          <div>
            <p className="text-xs text-muted-foreground">Berita acara serah terima</p>
            <p className="mt-0.5 break-all font-mono text-sm font-semibold">{item.nomorSurat}</p>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t pt-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><IkonOrang className="size-3.5" /> Pihak pertama: {item.namaPertama}</span>
            <span className="inline-flex items-center gap-1.5"><IkonOrang className="size-3.5" /> Pihak kedua: {item.namaKedua}</span>
          </div>
        </div>

        {ada || file ? (
          <div className="flex items-center gap-3 rounded-xl border p-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><FileText className="size-5" /></div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{file?.name ?? item.arsipNamaFile}</p>
              {ukuran ? <p className="text-xs text-muted-foreground">PDF · {Math.ceil(ukuran / 1024)} KB</p> : null}
            </div>
            {file && <Button variant="ghost" size="sm" disabled={proses} onClick={() => setFile(null)}>Ganti</Button>}
          </div>
        ) : (
          <label
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); pilih(e.dataTransfer.files[0]); }}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 py-14 text-center",
              drag ? "border-primary bg-primary/5" : "hover:border-primary/50 hover:bg-muted/40",
            )}
          >
            <CloudUpload className="size-8 text-primary" />
            <p className="text-sm font-medium">Seret PDF ke sini atau <span className="text-primary">pilih file</span></p>
            <p className="text-xs text-muted-foreground">Maksimal 4 MB</p>
            <input type="file" accept="application/pdf" className="sr-only" onChange={(e) => pilih(e.target.files?.[0])} />
          </label>
        )}

        {ada && (
          <iframe src={url} title="Preview arsip" className="h-[50vh] w-full rounded-xl border bg-muted" />
        )}

        {konfirmasi && (
          <p className="flex gap-2 text-sm text-destructive">
            <TriangleAlert className="size-4 shrink-0" /> File dihapus permanen dan status kembali menjadi draft.
          </p>
        )}
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t bg-muted/30 px-6 py-4">
        {!ada ? (
          <>
            <Button variant="outline" disabled={proses} onClick={onClose}>Batal</Button>
            <Button disabled={!file || proses} onClick={() => kirim("POST")}>
              {proses ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />} Unggah Arsip
            </Button>
          </>
        ) : konfirmasi ? (
          <>
            <Button variant="outline" disabled={proses} onClick={() => setKonfirmasi(false)}>Batal</Button>
            <Button variant="destructive" disabled={proses} onClick={() => kirim("DELETE")}>
              {proses ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />} Ya, hapus
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" className="mr-auto text-destructive" onClick={() => setKonfirmasi(true)}>
              <Trash2 className="size-4" /> Hapus
            </Button>
            <Button variant="outline" onClick={() => window.open(url, "_blank", "noopener")}>
              <Eye className="size-4" /> Buka PDF
            </Button>
            <Button onClick={() => window.open(`${url}?download=1`, "_self")}>
              <Download className="size-4" /> Unduh
            </Button>
          </>
        )}
      </div>
    </>
  );
}

export function BeritaAcaraArsipDialog(props: Props) {
  const [proses, setProses] = React.useState(false);
  return (
    <Dialog open={!!props.item} onOpenChange={(o) => !o && !proses && props.onClose()}>
      <DialogContent className="max-h-[92vh] gap-0 overflow-y-auto p-0 sm:max-w-3xl">
        {props.item && <Isi key={props.item.id} {...props} item={props.item} proses={proses} setProses={setProses} />}
      </DialogContent>
    </Dialog>
  );
}
