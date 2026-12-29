"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { downloadWord } from '@/lib/download-word'
import { Archive, ClipboardCheck, Download, Eye, FileClock, FileText, Mail, MoreHorizontal, StickyNote, Pencil, Plus, Search, Trash2, Upload } from "lucide-react";
import { DetailDialog, HapusDialog } from "@/modules/nota-dinas/components/nota-dinas-detail-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableSkeleton } from "@/components/table-skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/modules/surat-undangan/components/surat-undangan-badges";
import type { Pegawai } from "@/modules/berita-acara/components/berita-acara-form";
import { NotaDinasArsipDialog } from "@/modules/nota-dinas/components/nota-dinas-arsip-dialog";
import { NotaDinasForm, type Isian } from "@/modules/nota-dinas/components/nota-dinas-form";

type Surat = Isian & {
  id: string; nomorSurat: string; tanggalSurat: string; namaPenandatangan: string;
  status: "DRAFT" | "DIARSIPKAN"; arsipNamaFile: string | null;
};
const API = "/api/nota-dinas";

async function panggil<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error?.message ?? "Terjadi kesalahan.");
  return (body?.data ?? body) as T;
}
const gagal = (e: Error) => { toast.error(e.message); };

function Halaman() {
  const router = useRouter();
  const memo = useSearchParams().get("tab") === "memorandum";
  const jenis = memo ? "MEMORANDUM" : "NOTA_DINAS";
  const [muatan, setMuatan] = React.useState<{ jenis: string; data: Surat[]; error: boolean }>({ jenis: "", data: [], error: false });
  const [pegawai, setPegawai] = React.useState<Pegawai[]>([]);
  const [form, setForm] = React.useState<Surat | "baru" | null>(null);
  const [detail, setDetail] = React.useState<Surat | null>(null);
  const [arsip, setArsip] = React.useState<Surat | null>(null);
  const [hapusnya, setHapusnya] = React.useState<Surat | null>(null);
  const [menyimpan, setMenyimpan] = React.useState(false);
  const [cari, setCari] = React.useState("");
  const urutan = React.useRef(0);

  const muat = React.useCallback(() => {
    const giliran = ++urutan.current;
    panggil<Surat[]>(`${API}?jenis=${jenis}`)
      .then((data) => { if (giliran === urutan.current) setMuatan({ jenis, data, error: false }); })
      .catch((e: Error) => { if (giliran === urutan.current) { setMuatan({ jenis, data: [], error: true }); gagal(e); } });
  }, [jenis]);
  React.useEffect(() => { muat(); }, [muat]);
  React.useEffect(() => { panggil<Pegawai[]>("/api/berita-acara/pegawai").then(setPegawai).catch(gagal); }, []);

  const memuat = muatan.jenis !== jenis;
  const data = memuat ? [] : muatan.data;
  const daftar = data.filter((d) => `${d.nomorSurat} ${d.kepada} ${d.hal}`.toLowerCase().includes(cari.trim().toLowerCase()));
  const edit = form && form !== "baru" ? form : undefined;

  const hariIni = new Date().toLocaleDateString("en-CA");
  const tahunIni = data.filter((d) => d.tanggalSurat.startsWith(hariIni.slice(0, 4)));
  const arsipTahunIni = tahunIni.filter((d) => d.status === "DIARSIPKAN").length;
  const persen = tahunIni.length ? Math.round((arsipTahunIni / tahunIni.length) * 100) : 0;
  const kartu = [
    { label: "Total surat tahun ini", nilai: tahunIni.length, Icon: ClipboardCheck },
    { label: "Masih draft", nilai: data.filter((d) => d.status === "DRAFT").length, Icon: FileClock },
    { label: `Diarsipkan tahun ini (${persen}%)`, nilai: arsipTahunIni, Icon: Archive },
    { label: "Surat bulan ini", nilai: data.filter((d) => d.tanggalSurat.startsWith(hariIni.slice(0, 7))).length, Icon: FileText },
  ];

  const simpan = async (v: Isian) => {
    setMenyimpan(true);
    try {
      await panggil(edit ? `${API}/${edit.id}` : API, {
        method: edit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, jenis }),
      });
      toast.success("Surat disimpan.");
      setForm(null);
      muat();
    } catch (e) { gagal(e as Error); } finally { setMenyimpan(false); }
  };
  const hapus = async () => {
    if (!hapusnya) return;
    try {
      await panggil(`${API}/${hapusnya.id}`, { method: "DELETE" });
      toast.success("Surat dihapus.");
      setHapusnya(null);
      muat();
    } catch (e) { gagal(e as Error); }
  };

  return (
    <div className="grid gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2 text-primary"><FileText className="h-4 w-4" /></div>
          <div>
            <h1 className="text-lg font-semibold">Nota Dinas &amp; Memo</h1>
            <p className="text-sm text-muted-foreground">Kelola nota dinas dan memorandum.</p>
          </div>
        </div>
        <Button onClick={() => setForm("baru")}><Plus className="h-4 w-4" /> Tambah {memo ? "Memo" : "Nota Dinas"}</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kartu.map(({ label, nilai, Icon }) => (
          <Card key={label} className="py-4">
            <CardContent className="flex items-center justify-between px-5">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                {memuat ? <div className="mt-1 h-7 w-10 animate-pulse rounded bg-muted" /> : <p className="text-2xl font-semibold">{muatan.error ? "-" : nilai}</p>}
              </div>
              <Icon className="h-5 w-5 text-primary/60" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs value={memo ? "memorandum" : "nota-dinas"} onValueChange={(v) => { setCari(""); router.replace("?tab=" + v, { scroll: false }); }}>
              <TabsList>
                <TabsTrigger className="text-sm px-4" value="nota-dinas"><Mail className="h-4 w-4" /> Nota Dinas</TabsTrigger>
                <TabsTrigger className="text-sm px-4" value="memorandum"><StickyNote className="h-4 w-4" /> Memorandum</TabsTrigger>
              </TabsList>
            </Tabs>
            <InputGroup className="w-full sm:w-72">
              <InputGroupAddon><Search className="h-4 w-4" /></InputGroupAddon>
              <InputGroupInput placeholder="Cari nomor, kepada, hal..." value={cari} onChange={(e) => setCari(e.target.value)} />
            </InputGroup>
          </div>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>{["Nomor", "Tanggal", "Kepada", "Hal", "Status", "Arsip", "Dokumen", "Aksi"].map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="min-w-28 whitespace-normal break-all font-mono text-xs">{s.nomorSurat}</TableCell>
                    <TableCell>{new Date(s.tanggalSurat).toLocaleDateString("id-ID", { timeZone: "UTC" })}</TableCell>
                    <TableCell className="whitespace-normal">{s.kepada}</TableCell>
                    <TableCell className="whitespace-normal">{s.hal}</TableCell>
                    <TableCell><StatusBadge status={s.status} /></TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" onClick={() => setArsip(s)}
                        className={`h-5 cursor-pointer gap-1 rounded-full px-2 text-xs ${s.arsipNamaFile ? "border-red-500/30 bg-red-500/10 text-red-600" : "border-dashed border-primary/50"}`}>
                        {s.arsipNamaFile ? <FileText className="size-3" /> : <Upload className="size-3" />}
                        {s.arsipNamaFile ? "Lihat PDF" : "Unggah"}
                      </Button>
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" className="h-5 cursor-pointer gap-1 rounded-full border-blue-500/30 bg-blue-500/10 px-2 text-xs text-blue-600" onClick={() => downloadWord(`${API}/${s.id}/document`)}>
                        <Download className="size-3" /> Word
                      </Button>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="cursor-pointer" aria-label="Aksi" />}><MoreHorizontal className="size-4" /></DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="flex min-w-48 flex-col gap-0.5 p-1.5">
                          <DropdownMenuItem className="cursor-pointer gap-3 px-3 py-2 text-sm" onClick={() => setDetail(s)}><Eye className="size-4" /> Lihat detail</DropdownMenuItem>
                          {s.status === "DRAFT" && (
                            <>
                              <DropdownMenuItem className="cursor-pointer gap-3 px-3 py-2 text-sm" onClick={() => setForm(s)}><Pencil className="size-4" /> Edit</DropdownMenuItem>
                              <DropdownMenuItem className="cursor-pointer gap-3 px-3 py-2 text-sm text-red-600" onClick={() => setHapusnya(s)}><Trash2 className="size-4" /> Hapus</DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {memuat && <TableSkeleton lebar={["w-40", "w-20", "w-32", "w-32", "w-20", "w-24", "w-24", "w-10"]} />}
                {!memuat && daftar.length === 0 && (
                  <TableRow><TableCell colSpan={8} className="h-24 text-center text-muted-foreground">{muatan.error ? "Gagal memuat data." : "Belum ada data."}</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!form} onOpenChange={(o) => !o && !menyimpan && setForm(null)}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
          {form && (
            <NotaDinasForm key={edit?.id ?? "baru"} nomor={edit?.nomorSurat} memo={memo} pegawai={pegawai} menyimpan={menyimpan} onSubmit={simpan} onBatal={() => setForm(null)}
              initial={edit && { ...edit, dari: edit.dari ?? "", tempatSurat: edit.tempatSurat ?? "" }} />
          )}
        </DialogContent>
      </Dialog>

      <DetailDialog data={detail} onClose={() => setDetail(null)} />
      <HapusDialog data={hapusnya} onClose={() => setHapusnya(null)} onHapus={hapus} />

      <NotaDinasArsipDialog item={arsip} onClose={() => setArsip(null)} onSuccess={muat} />
    </div>
  );
}

export default function Page() {
  return (
    <React.Suspense>
      <Halaman />
    </React.Suspense>
  );
}
