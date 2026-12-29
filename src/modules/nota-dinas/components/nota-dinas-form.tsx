"use client";

import { NomorUrut } from "./nomor-urut";
import * as React from "react";
import { toast } from "sonner";
import { AlignLeft, Archive, ChevronsUpDown, Copy, FileText, Hash, ListChecks, Loader2, Mail, MapPin, PenLine, Save, Send, StickyNote, Type, UserRound } from "lucide-react";
import { Bagian, Field, Kepala } from "./nota-dinas-ui";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import klasifikasiData from "@/modules/sitatan/data/klasifikasi-arsip-bps.json";
import type { Pegawai } from "@/modules/berita-acara/components/berita-acara-form";

export type Isian = {
  kepada: string; dari: string; hal: string; alineaPembuka: string; isi: string; alineaPenutup: string;
  tempatSurat: string; penandatanganId: string; kodeKlasifikasi: string; tembusan: string[];
};

const KOSONG: Isian = { kepada: "", dari: "", hal: "", alineaPembuka: "", isi: "", alineaPenutup: "", tempatSurat: "Pangandaran", penandatanganId: "", kodeKlasifikasi: "", tembusan: [] };


export function NotaDinasForm({ memo, nomor, initial, pegawai, menyimpan, onSubmit, onBatal }: {
  memo: boolean; nomor?: string; initial?: Isian; pegawai: Pegawai[]; menyimpan: boolean;
  onSubmit: (v: Isian) => void; onBatal: () => void;
}) {
  const [v, setV] = React.useState<Isian>(initial ?? KOSONG);
  const [utama, setUtama] = React.useState("");
  const [buka, setBuka] = React.useState(false);
  const set = (k: keyof Isian, val: string) => setV((p) => ({ ...p, [k]: val }));
  const daftar = klasifikasiData.klasifikasi;
  const kode = daftar.find((k) => k.kode === utama);
  const judul = memo ? "Memorandum" : "Nota Dinas";

  const teks = (k: "kepada" | "dari" | "hal" | "tempatSurat", label: string) => (
    <Field label={label} wajib Icon={k === "kepada" ? UserRound : k === "dari" ? Send : k === "hal" ? Type : MapPin}>
      <Input aria-label={label} className="h-10" value={v[k]} onChange={(e) => set(k, e.target.value)} />
    </Field>
  );
  const panjang = (k: "alineaPembuka" | "isi" | "alineaPenutup", label: string, baris: number) => (
    <Field label={label} wajib lebar Icon={AlignLeft}>
      <textarea aria-label={label} rows={baris} value={v[k]} onChange={(e) => set(k, e.target.value)}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
    </Field>
  );

  const kirim = () => {
    const wajib = [v.kepada, v.hal, v.alineaPembuka, v.isi, v.alineaPenutup, memo ? v.tempatSurat : v.dari];
    if (!v.kodeKlasifikasi) return toast.error("Pilih klasifikasi.");
    if (wajib.some((x) => !x.trim()) || !v.penandatanganId) return toast.error("Lengkapi semua isian.");
    onSubmit({ ...v, tembusan: v.tembusan.map((t) => t.trim()).filter(Boolean) });
  };

  return (
    <>
      <Kepala Icon={memo ? StickyNote : Mail} judul={`${initial ? "Edit " : ""}${judul}${initial ? "" : " Baru"}`} ket={nomor ?? "Nomor surat dibuat otomatis."} />

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
        {!initial && (
          <Bagian Icon={Hash} judul="Nomor & Klasifikasi" ket="Menentukan nomor surat secara otomatis.">
            <Field label="Kode arsip" wajib Icon={Archive}>
                <Select value={utama} onValueChange={(val: string | null) => { if (!val) return; setUtama(val); set("kodeKlasifikasi", ""); }}>
                  <SelectTrigger aria-label="Kode arsip" className="h-10 w-full overflow-hidden">
                    <SelectValue placeholder="Pilih kode arsip">{kode ? `[${kode.kode}] ${kode.nama}` : "Pilih kode arsip"}</SelectValue>
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {daftar.map((k) => <SelectItem key={k.kode} value={k.kode}>[{k.kode}] {k.nama}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Subkode / Klasifikasi" wajib Icon={ListChecks}>
                <Popover open={buka} onOpenChange={setBuka}>
                  <PopoverTrigger disabled={!kode} className="inline-flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm disabled:opacity-50">
                    <span className="truncate">{v.kodeKlasifikasi || "Pilih subkode"}</span>
                    <ChevronsUpDown className="size-4 opacity-50" />
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-[340px] p-0 sm:w-[420px]">
                    <Command>
                      <CommandInput placeholder="Cari subkode atau uraian..." />
                      <CommandList className="max-h-72">
                        <CommandEmpty>Subkode tidak ditemukan.</CommandEmpty>
                        <CommandGroup>
                          {kode?.subkode.map((s) => (
                            <CommandItem key={s.kode} value={`${s.kode} ${s.kode_lengkap} ${s.uraian}`} className="cursor-pointer text-xs"
                              onSelect={() => { set("kodeKlasifikasi", s.kode_lengkap || s.kode); setBuka(false); }}>
                              [{s.kode}] {s.uraian}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </Field>
            <div className="rounded-xl border border-dashed border-primary/50 bg-primary/5 px-4 py-3 sm:col-span-2">
              <p className="text-xs text-muted-foreground">Preview nomor surat</p>
              <p className="break-all font-mono text-sm font-semibold"><NomorUrut />/32180/{v.kodeKlasifikasi || "[klasifikasi]"}/{new Date().getFullYear()}</p>
            </div>
          </Bagian>
        )}
        <Bagian Icon={UserRound} judul="Tujuan & Penandatangan" ket="Penerima, perihal, dan pejabat penanda tangan.">
          {teks("kepada", "Kepada (Yth.)")}
          {memo ? teks("tempatSurat", "Tempat surat") : teks("dari", "Dari")}
          {teks("hal", "Hal")}
          <Field label="Penandatangan" wajib Icon={PenLine}>
            <Select value={v.penandatanganId} onValueChange={(val: string | null) => val && set("penandatanganId", val)}>
              <SelectTrigger aria-label="Penandatangan" className="h-10 w-full overflow-hidden">
                <SelectValue placeholder="Pilih pegawai">{pegawai.find((p) => p.id === v.penandatanganId)?.nama ?? "Pilih pegawai"}</SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {pegawai.map((p) => <SelectItem key={p.id} value={p.id}>{p.nama}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        </Bagian>
        <Bagian Icon={FileText} judul="Isi Surat" ket="Pembuka, isi, penutup, dan tembusan.">
          {panjang("alineaPembuka", "Alinea pembuka", 2)}
          {panjang("isi", "Isi", 6)}
          {panjang("alineaPenutup", "Alinea penutup", 2)}
          <Field label="Tembusan (opsional, satu per baris)" lebar Icon={Copy}>
            <textarea aria-label="Tembusan" rows={3} value={v.tembusan.join("\n")} onChange={(e) => setV((p) => ({ ...p, tembusan: e.target.value.split("\n") }))}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          </Field>
        </Bagian>
      </div>

      <div className="flex shrink-0 justify-end gap-2 border-t bg-muted/30 px-5 py-3">
        <Button variant="outline" className="h-10" disabled={menyimpan} onClick={onBatal}>Batal</Button>
        <Button className="h-10 min-w-36" disabled={menyimpan} onClick={kirim}>
          {menyimpan ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Simpan
        </Button>
      </div>
    </>
  );
}
