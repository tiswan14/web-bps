"use client";

import { NomorPreview } from "./nomor-preview";
import * as React from "react";
import { toast } from "sonner";
import { ClipboardCheck, Loader2, Minus, Package, Plus, Save, Trash2, UserCheck, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { BeritaAcaraInput } from "../schemas/berita-acara.schema";

export type Pegawai = { id: string; nama: string; jabatan: string };

const BARANG = { kode_barang: "", nama_barang: "", jumlah: 1, satuan: "", keterangan: "", nup: 1, merk: "", tahun: new Date().getFullYear(), kondisi: "Baik" };
type Isian = Omit<BeritaAcaraInput, "barang"> & { barang: (typeof BARANG)[] };
const KONDISI = ["Baik", "Rusak Ringan", "Rusak Berat"];
const SATUAN = ["Buah", "Rim", "Box", "Pak", "Botol", "Lusin", "Set", "Unit"];

function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`grid min-w-0 content-start gap-1.5 ${className}`}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

export function BeritaAcaraForm({ initial, pegawai, menyimpan, onSubmit, onBatal, bmn = false }: {
  bmn?: boolean;
  initial?: BeritaAcaraInput;
  pegawai: Pegawai[];
  menyimpan: boolean;
  onSubmit: (v: BeritaAcaraInput) => void;
  onBatal: () => void;
}) {
  const [v, setV] = React.useState<Isian>((initial as Isian | undefined) ?? {
    tanggalSurat: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()),
    lokasi: "Kantor BPS Kabupaten Pangandaran",
    tempatSurat: "Pangandaran",
    pertamaId: "",
    keduaId: "",
    barang: [BARANG],
  });
  const [baru, setBaru] = React.useState(-1);

  const set = (k: keyof BeritaAcaraInput, val: string) => setV((p) => ({ ...p, [k]: val }));
  const setBarang = (i: number, k: string, val: string | number) =>
    setV((p) => ({ ...p, barang: p.barang.map((b, n) => (n === i ? { ...b, [k]: val } : b)) }));
  const tambah = () => {
    setBaru(v.barang.length);
    setV((p) => ({ ...p, barang: [...p.barang, BARANG] }));
  };

  const kirim = () => {
    if (!v.tanggalSurat || !v.lokasi.trim() || !v.tempatSurat.trim()) return toast.error("Lengkapi informasi surat.");
    if (!v.pertamaId || !v.keduaId) return toast.error("Pilih kedua pihak.");
    const i = v.barang.findIndex((b) => !b.kode_barang.trim() || !b.nama_barang.trim() ||
      (bmn ? !(b.nup >= 1) || !b.merk.trim() || !(b.tahun >= 1900) : !b.satuan.trim() || b.jumlah < 1));
    if (i >= 0) return toast.error(`Lengkapi data barang ${i + 1}.`);
    onSubmit(v);
  };

  return (
    <>
      <div className="flex shrink-0 items-center gap-3 border-b bg-primary/5 p-5 pr-12">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"><ClipboardCheck className="size-5" /></div>
        <div>
          <DialogTitle className="text-base font-semibold">{`${initial ? "Edit " : ""}BAST ${bmn ? "BMN" : "Persediaan"}${initial ? "" : " Baru"}`}</DialogTitle>
          <DialogDescription className="text-xs">Nomor surat dibuat otomatis.</DialogDescription>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
        {!initial && (
          <div className="rounded-xl border border-dashed border-primary/50 bg-primary/5 px-4 py-3">
            <p className="text-xs text-muted-foreground">Preview nomor surat</p>
            <p className="break-all font-mono text-sm font-semibold">
              <NomorPreview bmn={bmn} tanggal={v.tanggalSurat} />
            </p>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {([["pertamaId", "keduaId", "Pihak Pertama", "Yang menyerahkan", UserRound], ["keduaId", "pertamaId", "Pihak Kedua", "Yang menerima", UserCheck]] as const).map(([k, lain, judul, ket, Ikon]) => (
            <div key={k} className="space-y-3 rounded-xl border bg-muted/30 p-4">
              <div className="flex items-center gap-2">
                <Ikon className="size-4 text-primary" />
                <p className="text-sm font-semibold">{judul}</p>
                <p className="ml-auto text-xs text-muted-foreground">{ket}</p>
              </div>
              <Select value={v[k]} onValueChange={(val: string | null) => val && set(k, val)}>
                <SelectTrigger aria-label={judul} className="h-10 w-full overflow-hidden bg-background">
                  <SelectValue placeholder="Pilih pegawai">
                    {pegawai.find((p) => p.id === v[k])?.nama ?? <span className="text-muted-foreground">Pilih pegawai</span>}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {pegawai.filter((p) => p.id !== v[lain]).map((p) => <SelectItem key={p.id} value={p.id}>{p.nama}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Tanggal surat">
            <Input type="date" className="h-10" disabled={!!initial} value={v.tanggalSurat} onChange={(e) => set("tanggalSurat", e.target.value)} />
          </Field>
          <Field label="Tempat surat">
            <Input className="h-10" placeholder="Pangandaran" value={v.tempatSurat} onChange={(e) => set("tempatSurat", e.target.value)} />
          </Field>
          <Field label="Lokasi serah terima">
            <Input className="h-10" placeholder="Kantor BPS..." value={v.lokasi} onChange={(e) => set("lokasi", e.target.value)} />
          </Field>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Package className="size-4 text-primary" />
            <h3 className="text-sm font-semibold">Daftar barang</h3>
          </div>
          {v.barang.map((b, i) => (
            <div key={i} className="rounded-xl border p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">Barang {i + 1}</span>
                <Button type="button" variant="ghost" size="icon" aria-label={`Hapus barang ${i + 1}`} disabled={v.barang.length === 1}
                  onClick={() => { setBaru(-1); setV((p) => ({ ...p, barang: p.barang.filter((_, n) => n !== i) })); }}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
              {bmn ? (
              <div className="grid gap-3 sm:grid-cols-6">
                <Field label="Nama barang" className="sm:col-span-3">
                  <Input className="h-10" autoFocus={i === baru} placeholder="Contoh: Laptop" value={b.nama_barang} onChange={(e) => setBarang(i, "nama_barang", e.target.value)} />
                </Field>
                <Field label="Kode barang" className="sm:col-span-2">
                  <Input className="h-10" placeholder="Kode BMN" value={b.kode_barang} onChange={(e) => setBarang(i, "kode_barang", e.target.value)} />
                </Field>
                <Field label="NUP">
                  <Input type="number" min={1} className="h-10" value={b.nup || ""} onChange={(e) => setBarang(i, "nup", Number(e.target.value))} />
                </Field>
                <Field label="Merk / Tipe / SN" className="sm:col-span-3">
                  <Input className="h-10" placeholder="Lenovo ThinkPad T14 / SN: ..." value={b.merk} onChange={(e) => setBarang(i, "merk", e.target.value)} />
                </Field>
                <Field label="Tahun">
                  <Input type="number" className="h-10" value={b.tahun || ""} onChange={(e) => setBarang(i, "tahun", Number(e.target.value))} />
                </Field>
                <Field label="Kondisi" className="sm:col-span-2">
                  <Select value={b.kondisi} onValueChange={(val: string | null) => val && setBarang(i, "kondisi", val)}>
                    <SelectTrigger aria-label="Kondisi" className="h-10 w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>{KONDISI.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
              </div>
              ) : (
              <div className="grid gap-3 sm:grid-cols-6">
                <Field label="Nama barang" className="sm:col-span-4">
                  <Input className="h-10" autoFocus={i === baru} placeholder="Contoh: Kertas HVS A4 80 gr" value={b.nama_barang} onChange={(e) => setBarang(i, "nama_barang", e.target.value)} />
                </Field>
                <Field label="Kode barang" className="sm:col-span-2">
                  <Input className="h-10" placeholder="Kode persediaan" value={b.kode_barang} onChange={(e) => setBarang(i, "kode_barang", e.target.value)} />
                </Field>
                <div className="grid content-start gap-1.5 sm:col-span-2">
                  <span className="text-xs font-medium text-muted-foreground">Jumlah</span>
                  <div className="flex gap-1">
                    <Button type="button" variant="outline" size="icon" className="size-10" aria-label="Kurangi" disabled={b.jumlah <= 1} onClick={() => setBarang(i, "jumlah", b.jumlah - 1)}><Minus className="size-4" /></Button>
                    <Input type="number" min={1} aria-label="Jumlah" className="h-10 text-center" value={b.jumlah || ""} onChange={(e) => setBarang(i, "jumlah", Number(e.target.value))} />
                    <Button type="button" variant="outline" size="icon" className="size-10" aria-label="Tambah jumlah" onClick={() => setBarang(i, "jumlah", b.jumlah + 1)}><Plus className="size-4" /></Button>
                  </div>
                </div>
                <Field label="Satuan" className="sm:col-span-1">
                  <Input className="h-10" list="satuan-bast" placeholder="Rim" value={b.satuan} onChange={(e) => setBarang(i, "satuan", e.target.value)} />
                </Field>
                <Field label="Keterangan (opsional)" className="sm:col-span-3">
                  <Input className="h-10" placeholder="Catatan untuk barang ini" value={b.keterangan} onChange={(e) => setBarang(i, "keterangan", e.target.value)} />
                </Field>
              </div>
              )}
            </div>
          ))}
          <datalist id="satuan-bast">{SATUAN.map((x) => <option key={x} value={x} />)}</datalist>
          <Button type="button" variant="outline" className="h-11 w-full border-dashed border-primary/50 text-primary" onClick={tambah}>
            <Plus className="size-4" /> Tambah barang
          </Button>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 border-t bg-muted/30 px-5 py-3">
        <p className="mr-auto text-sm text-muted-foreground">{v.barang.length} barang</p>
        <Button variant="outline" className="h-10" disabled={menyimpan} onClick={onBatal}>Batal</Button>
        <Button className="h-10 min-w-36" disabled={menyimpan} onClick={kirim}>
          {menyimpan ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {menyimpan ? "Menyimpan..." : initial ? "Simpan perubahan" : "Simpan BAST"}
        </Button>
      </div>
    </>
  );
}
