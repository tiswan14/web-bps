"use client";

import * as React from "react";
import { toast } from "sonner";
import { Archive, Download, Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BeritaAcaraArsipDialog } from "@/modules/berita-acara/components/berita-acara-arsip-dialog";
import { BeritaAcaraForm, type Pegawai } from "@/modules/berita-acara/components/berita-acara-form";
import type { BeritaAcaraInput } from "@/modules/berita-acara/schemas/berita-acara.schema";

type Bast = BeritaAcaraInput & {
  id: string; nomorSurat: string; namaPertama: string; namaKedua: string;
  status: "DRAFT" | "DIARSIPKAN"; arsipNamaFile: string | null;
};

const API = "/api/berita-acara";

async function panggil<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error?.message ?? "Terjadi kesalahan.");
  return (body?.data ?? body) as T;
}

const gagal = (e: Error) => { toast.error(e.message); };

export default function BeritaAcaraPage() {
  const [data, setData] = React.useState<Bast[]>([]);
  const [pegawai, setPegawai] = React.useState<Pegawai[]>([]);
  const [form, setForm] = React.useState<Bast | "baru" | null>(null);
  const [arsip, setArsip] = React.useState<Bast | null>(null);
  const [menyimpan, setMenyimpan] = React.useState(false);

  const muat = React.useCallback(() => { panggil<Bast[]>(API).then(setData).catch(gagal); }, []);

  React.useEffect(() => {
    muat();
    panggil<Pegawai[]>(`${API}/pegawai`).then(setPegawai).catch(gagal);
  }, [muat]);

  const edit = form && form !== "baru" ? form : undefined;

  const simpan = async (v: BeritaAcaraInput) => {
    setMenyimpan(true);
    try {
      await panggil(edit ? `${API}/${edit.id}` : API, {
        method: edit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      toast.success("Berita acara disimpan.");
      setForm(null);
      muat();
    } catch (e) {
      gagal(e as Error);
    } finally {
      setMenyimpan(false);
    }
  };

  const hapus = (s: Bast) => {
    if (!window.confirm(`Hapus ${s.nomorSurat}?`)) return;
    panggil(`${API}/${s.id}`, { method: "DELETE" }).then(muat).catch(gagal);
  };

  return (
    <div className="grid gap-4 p-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">BAST Persediaan</h1>
        <Button onClick={() => setForm("baru")}><Plus className="size-4" /> Tambah</Button>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {["Nomor", "Tanggal", "Pihak Pertama", "Pihak Kedua", "Status", "Aksi"].map((h) => <TableHead key={h}>{h}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-mono text-xs">{s.nomorSurat}</TableCell>
                <TableCell>{new Date(s.tanggalSurat).toLocaleDateString("id-ID", { timeZone: "UTC" })}</TableCell>
                <TableCell>{s.namaPertama}</TableCell>
                <TableCell>{s.namaKedua}</TableCell>
                <TableCell>{s.status === "DRAFT" ? "Draft" : "Diarsipkan"}</TableCell>
                <TableCell className="flex gap-1">
                  <Button variant="ghost" size="icon" aria-label="Unduh Word" onClick={() => window.open(`${API}/${s.id}/document`, "_self")}><Download className="size-4" /></Button>
                  <Button variant="ghost" size="icon" aria-label="Arsip" onClick={() => setArsip(s)}><Archive className="size-4" /></Button>
                  <Button variant="ghost" size="icon" aria-label="Edit" disabled={s.status !== "DRAFT"} onClick={() => setForm(s)}><Pencil className="size-4" /></Button>
                  <Button variant="ghost" size="icon" aria-label="Hapus" disabled={s.status !== "DRAFT"} onClick={() => hapus(s)}><Trash2 className="size-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">Belum ada data.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!form} onOpenChange={(o) => !o && !menyimpan && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
          <DialogTitle>{edit ? "Edit BAST" : "Tambah BAST"}</DialogTitle>
          {form && (
            <BeritaAcaraForm
              key={edit?.id ?? "baru"}
              pegawai={pegawai}
              menyimpan={menyimpan}
              onSubmit={simpan}
              initial={edit && { ...edit, tanggalSurat: edit.tanggalSurat.slice(0, 10) }}
            />
          )}
        </DialogContent>
      </Dialog>

      <BeritaAcaraArsipDialog item={arsip} onClose={() => setArsip(null)} onSuccess={muat} />
    </div>
  );
}
