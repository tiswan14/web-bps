"use client";
import { useState } from "react";
import { Copy, Eye, MapPin, PenLine, Send, Hash, LoaderCircle, Trash2, TriangleAlert, Type, X, UserRound, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Kepala } from "./nota-dinas-ui";

type Data = {
  nomorSurat: string; kepada: string; dari?: string | null; hal: string; tempatSurat?: string | null;
  namaPenandatangan: string; alineaPembuka: string; isi: string; alineaPenutup: string; tembusan: string[];
};
function Info({ Icon, label, nilai }: { Icon: LucideIcon; label: string; nilai: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-full bg-primary/10 p-2 text-primary"><Icon className="size-4" /></div>
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="break-words text-sm font-semibold">{nilai}</dd>
      </div>
    </div>
  );
}

export function DetailDialog({ data, onClose }: { data: Data | null; onClose: () => void }) {
  return (
    <Dialog open={!!data} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
        {data && (
          <>
            <Kepala Icon={Eye} judul="Detail Surat" ket={data.nomorSurat} />
            <div className="min-h-0 flex-1 overflow-y-auto p-6">
              <dl className="grid gap-5 sm:grid-cols-2">
                <Info Icon={UserRound} label="Kepada" nilai={data.kepada} />
                {data.dari && <Info Icon={Send} label="Dari" nilai={data.dari} />}
                <Info Icon={Type} label="Hal" nilai={data.hal} />
                {data.tempatSurat && <Info Icon={MapPin} label="Tempat surat" nilai={data.tempatSurat} />}
                <Info Icon={PenLine} label="Penandatangan" nilai={data.namaPenandatangan} />
              </dl>

              <article className="mt-6 space-y-4 border-t pt-6 text-sm leading-7">
                {[data.alineaPembuka, data.isi, data.alineaPenutup].map((t, i) => (
                  <p key={i} className="whitespace-pre-wrap break-words">{t}</p>
                ))}
              </article>

              {data.tembusan.length > 0 && (
                <div className="mt-6 border-t pt-4">
                  <p className="flex items-center gap-2 text-sm font-semibold"><Copy className="size-4 text-primary" /> Tembusan</p>
                  <ol className="mt-2 list-decimal pl-5 text-sm text-muted-foreground">
                    {data.tembusan.map((t, i) => <li key={i}>{t}</li>)}
                  </ol>
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function HapusDialog({ data, onClose, onHapus }: { data: Data | null; onClose: () => void; onHapus: () => Promise<void> }) {
  const [proses, setProses] = useState(false);
  const hapus = async () => {
    setProses(true);
    await onHapus();
    setProses(false);
  };

  return (
    <Dialog open={!!data} onOpenChange={(o) => !o && !proses && onClose()}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
        {data && (
          <>
            <div className="flex flex-col items-center gap-3 bg-destructive/5 px-6 py-7 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-8 ring-destructive/5">
                <TriangleAlert className="size-7" />
              </div>
              <DialogTitle className="text-lg font-semibold">Hapus surat ini?</DialogTitle>
              <DialogDescription className="text-sm">Data yang sudah dihapus tidak bisa dikembalikan.</DialogDescription>
            </div>

            <dl className="m-6 divide-y rounded-xl border">
              {([[Hash, "Nomor", data.nomorSurat], [UserRound, "Kepada", data.kepada], [Type, "Hal", data.hal]] as const).map(([Icon, label, nilai]) => (
                <div key={label} className="flex items-start gap-3 px-4 py-3">
                  <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <dt className="w-20 shrink-0 text-sm text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 break-all text-sm font-semibold">{nilai}</dd>
                </div>
              ))}
            </dl>

            <div className="flex justify-end gap-2 border-t bg-muted/30 px-6 py-4">
              <Button variant="outline" className="h-10 min-w-28" disabled={proses} onClick={onClose}><X className="size-4" /> Batal</Button>
              <Button variant="destructive" className="h-10 min-w-36" disabled={proses} onClick={hapus}>
                {proses ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                {proses ? "Menghapus..." : "Ya, hapus"}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
