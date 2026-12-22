"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BeritaAcaraInput } from "../schemas/berita-acara.schema";

export type Pegawai = { id: string; nama: string; jabatan: string };

const BARANG = { kode_barang: "", nama_barang: "", jumlah: 1, satuan: "", keterangan: "" };
const KOLOM = [
  ["kode_barang", "Kode barang"],
  ["nama_barang", "Nama barang"],
  ["jumlah", "Jumlah"],
  ["satuan", "Satuan"],
  ["keterangan", "Keterangan"],
] as const;

export function BeritaAcaraForm({ initial, pegawai, menyimpan, onSubmit }: {
  initial?: BeritaAcaraInput;
  pegawai: Pegawai[];
  menyimpan: boolean;
  onSubmit: (v: BeritaAcaraInput) => void;
}) {
  const [v, setV] = React.useState<BeritaAcaraInput>(initial ?? {
    tanggalSurat: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()),
    lokasi: "Kantor BPS Kabupaten Pangandaran",
    tempatSurat: "Pangandaran",
    pertamaId: "",
    keduaId: "",
    barang: [BARANG],
  });

  const set = (k: keyof BeritaAcaraInput, val: string) => setV((p) => ({ ...p, [k]: val }));
  const setBarang = (i: number, k: string, val: string | number) =>
    setV((p) => ({ ...p, barang: p.barang.map((b, n) => (n === i ? { ...b, [k]: val } : b)) }));

  return (
    <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); onSubmit(v); }}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Label className="grid gap-1.5">Tanggal surat
          <Input type="date" required disabled={!!initial} value={v.tanggalSurat} onChange={(e) => set("tanggalSurat", e.target.value)} />
        </Label>
        <Label className="grid gap-1.5">Lokasi serah terima
          <Input required value={v.lokasi} onChange={(e) => set("lokasi", e.target.value)} />
        </Label>
        <Label className="grid gap-1.5">Tempat surat
          <Input required value={v.tempatSurat} onChange={(e) => set("tempatSurat", e.target.value)} />
        </Label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {([["pertamaId", "Pihak Pertama"], ["keduaId", "Pihak Kedua"]] as const).map(([k, label]) => (
          <Label key={k} className="grid gap-1.5">{label}
            <select required value={v[k]} onChange={(e) => set(k, e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
              <option value="">Pilih pegawai</option>
              {pegawai.map((p) => <option key={p.id} value={p.id}>{p.nama} ({p.jabatan})</option>)}
            </select>
          </Label>
        ))}
      </div>

      <div className="grid gap-2">
        <p className="text-sm font-medium">Daftar barang</p>
        {v.barang.map((b, i) => (
          <div key={i} className="grid gap-2 rounded-md border p-2 sm:grid-cols-[1fr_2fr_80px_1fr_1fr_auto]">
            {KOLOM.map(([k, label]) => (
              <Input
                key={k}
                placeholder={label}
                aria-label={label}
                required={k !== "keterangan"}
                type={k === "jumlah" ? "number" : "text"}
                min={k === "jumlah" ? 1 : undefined}
                value={b[k]}
                onChange={(e) => setBarang(i, k, k === "jumlah" ? Number(e.target.value) : e.target.value)}
              />
            ))}
            <Button type="button" variant="ghost" size="icon" aria-label="Hapus barang" disabled={v.barang.length === 1}
              onClick={() => setV((p) => ({ ...p, barang: p.barang.filter((_, n) => n !== i) }))}>
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => setV((p) => ({ ...p, barang: [...p.barang, BARANG] }))}>
          <Plus className="size-4" /> Tambah barang
        </Button>
      </div>

      <Button type="submit" disabled={menyimpan}>{menyimpan ? "Menyimpan..." : "Simpan"}</Button>
    </form>
  );
}
