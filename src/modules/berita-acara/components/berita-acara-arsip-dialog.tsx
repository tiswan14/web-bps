"use client";

import * as React from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function BeritaAcaraArsipDialog({ item, onClose, onSuccess }: {
  item: { id: string; nomorSurat: string; arsipNamaFile: string | null } | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [proses, setProses] = React.useState(false);
  const url = `/api/berita-acara/${item?.id}/arsip`;

  const kirim = async (init: RequestInit, pesan: string) => {
    setProses(true);
    try {
      const res = await fetch(url, init);
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.error?.message ?? "Gagal memproses arsip.");
      toast.success(pesan);
      onSuccess();
      onClose();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setProses(false);
    }
  };

  const unggah = (file?: File) => {
    if (!file) return;
    const data = new FormData();
    data.set("file", file);
    kirim({ method: "POST", body: data }, "Arsip diunggah.");
  };

  return (
    <Dialog open={!!item} onOpenChange={(o) => !o && !proses && onClose()}>
      <DialogContent>
        <DialogTitle>Arsip BAST</DialogTitle>
        <DialogDescription>{item?.nomorSurat}</DialogDescription>
        {item?.arsipNamaFile ? (
          <div className="grid gap-2">
            <p className="truncate text-sm">{item.arsipNamaFile}</p>
            <Button onClick={() => window.open(url, "_blank", "noopener")}>Lihat PDF</Button>
            <Button variant="outline" onClick={() => window.open(`${url}?download=1`, "_self")}>Unduh</Button>
            <Button variant="destructive" disabled={proses}
              onClick={() => window.confirm("Hapus arsip ini?") && kirim({ method: "DELETE" }, "Arsip dihapus.")}>
              Hapus arsip
            </Button>
          </div>
        ) : (
          <div className="grid gap-2">
            <Input type="file" accept="application/pdf" disabled={proses} onChange={(e) => unggah(e.target.files?.[0])} />
            <p className="text-xs text-muted-foreground">{proses ? "Mengunggah..." : "PDF bertanda tangan, maksimal 4 MB."}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
