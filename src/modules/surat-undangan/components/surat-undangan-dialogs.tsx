"use client";

import * as React from "react";
import { toast } from "sonner";
import { AlignLeft, CalendarDays, Clock, Copy, ListChecks, Loader2, Mail, MapPin, Paperclip, PenLine, StickyNote, Trash2, TriangleAlert, User, type LucideIcon } from "lucide-react";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SifatBadge, StatusBadge } from "./surat-undangan-badges";

type Surat = {
  nomorSurat: string; namaAcara: string; sifat: string; status: string; kepada: string; tujuan: string;
  catatan: string | null; jumlahLampiran: string | null; tanggalAcara: string; waktu: string; tempat: string;
  acara: string; namaPenandatangan: string; jabatanPenandatangan: string; nipPenandatangan?: string;
};

function Info({ Icon, label, isi, lebar }: { Icon: LucideIcon; label: string; isi: string; lebar?: boolean }) {
  return (
    <div className={`flex gap-3 ${lebar ? "sm:col-span-2" : ""}`}>
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Icon className="size-4" /></div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="whitespace-pre-wrap break-words text-sm font-medium">{isi}</p>
      </div>
    </div>
  );
}

export function DetailDialog({ surat, onClose }: { surat: Surat | null; onClose: () => void }) {
  const salin = async () => {
    await navigator.clipboard.writeText(surat!.nomorSurat);
    toast.success("Nomor surat disalin.");
  };
  return (
    <Dialog open={!!surat} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
        {surat && (
          <>
            <div className="flex gap-3 border-b bg-primary/5 p-5 pr-12">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Mail className="size-5" /></div>
              <div className="min-w-0 space-y-2">
                <DialogTitle className="text-base font-semibold">{surat.namaAcara}</DialogTitle>
                <DialogDescription className="flex items-center gap-1 font-mono text-xs">
                  <span className="truncate">{surat.nomorSurat}</span>
                  <Button variant="ghost" size="icon" className="size-6" onClick={salin} aria-label="Salin nomor"><Copy className="size-3" /></Button>
                </DialogDescription>
                <div className="flex flex-wrap gap-2"><SifatBadge sifat={surat.sifat} /><StatusBadge status={surat.status} /></div>
              </div>
            </div>
            <div className="grid gap-5 overflow-y-auto p-5 sm:grid-cols-2">
              <div className="grid gap-3 rounded-xl border bg-muted/40 p-4 sm:col-span-2 sm:grid-cols-2">
                <Info lebar Icon={CalendarDays} label="Hari / Tanggal" isi={new Date(surat.tanggalAcara).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })} />
                <Info Icon={Clock} label="Waktu" isi={`${surat.waktu} WIB`} />
                <Info Icon={MapPin} label="Tempat" isi={surat.tempat} />
              </div>
              <Info Icon={User} label="Kepada" isi={surat.kepada} />
              <Info Icon={Paperclip} label="Lampiran" isi={surat.jumlahLampiran || "-"} />
              <Info lebar Icon={AlignLeft} label="Isi Surat" isi={surat.tujuan} />
              <Info lebar Icon={ListChecks} label="Acara" isi={surat.acara} />
              <Info lebar Icon={StickyNote} label="Catatan" isi={surat.catatan || "-"} />
            </div>
            <div className="flex items-center justify-between gap-3 border-t bg-muted/40 p-4">
              <Info Icon={PenLine} label={surat.jabatanPenandatangan} isi={`${surat.namaPenandatangan}${surat.nipPenandatangan ? `\nNIP. ${surat.nipPenandatangan}` : ""}`} />
              <Button variant="outline" onClick={onClose}>Tutup</Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function HapusDialog({ surat, onClose, onHapus }: { surat: Surat | null; onClose: () => void; onHapus: () => Promise<void> }) {
  const [proses, setProses] = React.useState(false);
  const hapus = async () => {
    setProses(true);
    await onHapus();
    setProses(false);
  };
  return (
    <AlertDialog open={!!surat} onOpenChange={(o) => !o && !proses && onClose()}>
      <AlertDialogContent className="gap-5 p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive"><TriangleAlert className="size-6" /></div>
          <AlertDialogTitle>Hapus surat ini?</AlertDialogTitle>
          <AlertDialogDescription>Surat beserta arsipnya akan dihapus permanen.</AlertDialogDescription>
        </div>
        {surat && (
          <div className="rounded-lg border bg-muted/40 p-3 text-center">
            <p className="text-sm font-medium">{surat.namaAcara}</p>
            <p className="break-all font-mono text-xs text-muted-foreground">{surat.nomorSurat}</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <AlertDialogCancel disabled={proses}>Batal</AlertDialogCancel>
          <AlertDialogAction disabled={proses} onClick={hapus} className="bg-destructive text-white hover:bg-destructive/90">
            {proses ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />} Hapus
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
