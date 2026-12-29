"use client";
import { useSearchParams } from "next/navigation";

import { MoreHorizontal as IkonMenu, Eye as IkonLihat } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { BeritaAcaraDetailDialog, type DetailBast } from "./berita-acara-detail-dialog";
import { Loader2 as IkonMuat, TriangleAlert as IkonPeringatan } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@/components/ui/alert-dialog";
import * as React from "react";
import { toast } from "sonner";
import { downloadWord } from '@/lib/download-word'
import { FileText, Laptop, Package, Search, Upload, Archive, ClipboardCheck, FileClock, Download, Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/modules/surat-undangan/components/surat-undangan-badges";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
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

export function BeritaAcaraPersediaan() {
  const [data, setData] = React.useState<Bast[]>([]);
  const [pegawai, setPegawai] = React.useState<Pegawai[]>([]);
  const [form, setForm] = React.useState<Bast | "baru" | null>(null);
  const [arsip, setArsip] = React.useState<Bast | null>(null);
  const [menyimpan, setMenyimpan] = React.useState(false);
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "bmn" ? "bmn" : "persediaan";
  const setTab = (v: string) => window.history.replaceState(null, "", "?tab=" + v);
  const [cari, setCari] = React.useState("");

  const [memuat, setMemuat] = React.useState(true);
  const [gagalMuat, setGagalMuat] = React.useState(false);

  const urutan = React.useRef(0);
  const bmn = tab === "bmn";

  const muat = React.useCallback(() => {
    const giliran = ++urutan.current;
    panggil<Bast[]>(bmn ? `${API}?jenis=BMN` : API)
      .then((d) => { if (giliran !== urutan.current) return; setData(d); setGagalMuat(false); })
      .catch((e: Error) => { if (giliran !== urutan.current) return; setGagalMuat(true); gagal(e); })
      .finally(() => { if (giliran === urutan.current) setMemuat(false); });
  }, [bmn]);

  React.useEffect(() => {
    muat();
    panggil<Pegawai[]>(`${API}/pegawai`).then(setPegawai).catch(gagal);
  }, [muat]);

  const edit = form && form !== "baru" ? form : undefined;

  const daftar = data.filter((d) =>
    `${d.nomorSurat} ${d.namaPertama} ${d.namaKedua}`.toLowerCase().includes(cari.trim().toLowerCase()));

  const simpan = async (v: BeritaAcaraInput) => {
    setMenyimpan(true);
    try {
      await panggil(edit ? `${API}/${edit.id}` : bmn ? `${API}?jenis=BMN` : API, {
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

  const [detail, setDetail] = React.useState<Bast | null>(null);
  const [akanHapus, setAkanHapus] = React.useState<Bast | null>(null);
  const [menghapus, setMenghapus] = React.useState(false);

  const hapus = async () => {
    if (!akanHapus) return;
    setMenghapus(true);
    try {
      await panggil(`${API}/${akanHapus.id}`, { method: "DELETE" });
      toast.success("Berita acara dihapus.");
      setAkanHapus(null);
      muat();
    } catch (e) {
      gagal(e as Error);
    } finally {
      setMenghapus(false);
    }
  };

  const hariIni = new Date().toLocaleDateString("en-CA");
  const tahunIni = data.filter((d) => d.tanggalSurat.startsWith(hariIni.slice(0, 4)));
  const bulanIni = data.filter((d) => d.tanggalSurat.startsWith(hariIni.slice(0, 7)));
  const arsipTahunIni = tahunIni.filter((d) => d.status === "DIARSIPKAN").length;
  const persenArsip = tahunIni.length ? Math.round((arsipTahunIni / tahunIni.length) * 100) : 0;

  return (
    <div className="grid gap-4 p-4">
      <BeritaAcaraDetailDialog bmn={bmn} data={detail as unknown as DetailBast | null} onClose={() => setDetail(null)} />
      <AlertDialog open={!!akanHapus} onOpenChange={(o) => !o && !menghapus && setAkanHapus(null)}>
        <AlertDialogContent className="gap-5 p-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive"><IkonPeringatan className="size-6" /></div>
            <AlertDialogTitle>Hapus berita acara ini?</AlertDialogTitle>
            <AlertDialogDescription>Data akan dihapus permanen.</AlertDialogDescription>
          </div>
          <p className="break-all rounded-lg border bg-muted/40 p-3 text-center font-mono text-xs">{akanHapus?.nomorSurat}</p>
          <div className="grid grid-cols-2 gap-3">
            <AlertDialogCancel disabled={menghapus}>Batal</AlertDialogCancel>
            <AlertDialogAction disabled={menghapus} onClick={hapus} className="bg-destructive text-white hover:bg-destructive/90">
              {menghapus ? <IkonMuat className="size-4 animate-spin" /> : <Trash2 className="size-4" />} Hapus
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2 text-primary"><ClipboardCheck className="h-4 w-4" /></div>
          <div>
            <h1 className="text-lg font-semibold">Berita Acara</h1>
            <p className="text-sm text-muted-foreground">Kelola serah terima persediaan dan BMN.</p>
          </div>
        </div>
        <Button onClick={() => setForm("baru")}><Plus className="h-4 w-4" /> Tambah BAST</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total BAST tahun ini", nilai: tahunIni.length, Icon: ClipboardCheck },
          { label: "Masih draft", nilai: data.filter((d) => d.status === "DRAFT").length, Icon: FileClock },
          { label: `Diarsipkan tahun ini (${persenArsip}%)`, nilai: arsipTahunIni, Icon: Archive },
          { label: "BAST bulan ini", nilai: bulanIni.length, Icon: FileText },
        ].map(({ label, nilai, Icon }) => (
          <Card key={label} className="py-4">
            <CardContent className="flex items-center justify-between px-5">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                {memuat ? (
                  <div className="mt-1 h-7 w-10 animate-pulse rounded bg-muted" />
                ) : (
                  <p className="text-2xl font-semibold">{gagalMuat ? "-" : nilai}</p>
                )}
              </div>
              <Icon className="h-5 w-5 text-primary/60" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs value={tab} onValueChange={(v) => { if (v === tab) return; setTab(v as string); setData([]); setMemuat(true); setCari(""); }}>
              <TabsList>
                <TabsTrigger className="text-sm px-4" value="persediaan"><Package className="h-4 w-4" /> Persediaan</TabsTrigger>
                <TabsTrigger className="text-sm px-4" value="bmn"><Laptop className="h-4 w-4" /> BMN</TabsTrigger>
              </TabsList>
            </Tabs>
            <InputGroup className="w-full sm:w-72">
                <InputGroupAddon><Search className="h-4 w-4" /></InputGroupAddon>
                <InputGroupInput placeholder="Cari nomor atau pihak..." value={cari} onChange={(e) => setCari(e.target.value)} />
              </InputGroup>
          </div>
                <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {["Nomor", "Tanggal", "Pihak Pertama", "Pihak Kedua", "Status", "Arsip", "Dokumen", "Aksi"].map((h) => <TableHead key={h}>{h}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {daftar.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="min-w-28 whitespace-normal break-all font-mono text-xs">{s.nomorSurat}</TableCell>
                <TableCell>{new Date(s.tanggalSurat).toLocaleDateString("id-ID", { timeZone: "UTC" })}</TableCell>
                <TableCell className="whitespace-normal">{s.namaPertama}</TableCell>
                <TableCell className="whitespace-normal">{s.namaKedua}</TableCell>
                <TableCell><StatusBadge status={s.status} /></TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" onClick={() => setArsip(s)}
                    className={`h-5 w-auto cursor-pointer gap-1 rounded-full px-2 text-xs ${s.arsipNamaFile ? "border-red-500/30 bg-red-500/10 text-red-600 hover:bg-red-500/20" : "border-dashed border-primary/50"}`}>
                    {s.arsipNamaFile ? <FileText className="size-3" /> : <Upload className="size-3" />}
                    {s.arsipNamaFile ? "Lihat PDF" : "Unggah"}
                  </Button>
                </TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" className="h-5 cursor-pointer gap-1 rounded-full border-blue-500/30 bg-blue-500/10 px-2 text-xs text-blue-600 hover:bg-blue-500/20 hover:text-blue-700" onClick={() => downloadWord(`${API}/${s.id}/document`)}>
                    <Download className="size-3" /> Word
                  </Button>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="cursor-pointer" aria-label="Aksi" />}>
                      <IkonMenu className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="flex min-w-48 flex-col gap-0.5 p-1.5">
                      <DropdownMenuItem className="cursor-pointer gap-3 px-3 py-2 text-sm" onClick={() => setDetail(s)}><IkonLihat className="size-4" /> Lihat detail</DropdownMenuItem>
                      {s.status === "DRAFT" && (
                        <>
                          <DropdownMenuItem className="cursor-pointer gap-3 px-3 py-2 text-sm" onClick={() => setForm(s)}><Pencil className="size-4" /> Edit</DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer gap-3 px-3 py-2 text-sm text-red-600" onClick={() => setAkanHapus(s)}><Trash2 className="size-4" /> Hapus</DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {memuat && Array.from({ length: 5 }, (_, baris) => (
              <TableRow key={`memuat-${baris}`}>
                {["w-40", "w-20", "w-32", "w-32", "w-20", "w-24", "w-24", "w-10"].map((lebar, kolom) => (
                  <TableCell key={kolom}><div className={`h-5 animate-pulse rounded bg-muted ${lebar}`} /></TableCell>
                ))}
              </TableRow>
            ))}
            {!memuat && daftar.length === 0 && (
              <TableRow><TableCell colSpan={8} className="h-24 text-center text-muted-foreground">{gagalMuat ? "Gagal memuat data. Coba muat ulang halaman." : "Belum ada data."}</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
        </CardContent>
      </Card>

      <Dialog open={!!form} onOpenChange={(o) => !o && !menyimpan && setForm(null)}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
          
          {form && (
            <BeritaAcaraForm
              bmn={bmn}
              key={edit?.id ?? "baru"}
              pegawai={pegawai}
              menyimpan={menyimpan}
              onSubmit={simpan}
              onBatal={() => setForm(null)}
              initial={edit && { ...edit, tanggalSurat: edit.tanggalSurat.slice(0, 10) }}
            />
          )}
        </DialogContent>
      </Dialog>

      <BeritaAcaraArsipDialog item={arsip} onClose={() => setArsip(null)} onSuccess={muat} />
    </div>
  );
}
