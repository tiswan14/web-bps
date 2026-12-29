"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import * as React from "react";
import { toast } from "sonner";
import { Upload, Building2, Download, FileText, Eye, Inbox, Mail, MoreHorizontal, Pencil, Plus, Search, Send, Trash2 } from "lucide-react";

import { SifatBadge, StatusBadge } from "@/modules/surat-undangan/components/surat-undangan-badges";
import { DetailDialog, HapusDialog } from "@/modules/surat-undangan/components/surat-undangan-dialogs";
import { SuratUndanganForm, type SuratUndanganFormValues } from "@/modules/surat-undangan/components/surat-undangan-form";
import { SuratUndanganArsipDialog } from "@/modules/surat-undangan/components/surat-undangan-arsip-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { downloadSuratUndanganWord } from "@/modules/surat-undangan/services/surat-undangan-download";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableSkeleton } from "@/components/table-skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";


type Jenis = "INTERNAL" | "EKSTERNAL";
type Surat = {
  id: string; jenis: Jenis; nomorSurat: string; tanggalSurat: string; sifat: string; status: "DRAFT" | "DIARSIPKAN";
  namaAcara: string; kepada: string; tujuan: string; catatan: string | null; jumlahLampiran: string | null;
  tanggalAcara: string; waktu: string; tempat: string; acara: string;
  namaPenandatangan: string; jabatanPenandatangan: string;
  arsipNamaFile: string | null; arsipTipeFile: string | null; arsipUkuran: number | null; arsipDiunggahPada: string | null;
};

const API = "/api/surat-undangan";
const NAMA: Record<Jenis, string> = { INTERNAL: "Internal", EKSTERNAL: "Eksternal" };

const formatTanggal = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

async function panggil<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error?.message ?? "Terjadi kesalahan.");
  return (body?.data ?? body) as T;
}

function IsiHalaman() {
  const searchParams = useSearchParams();
  const tab: Jenis = searchParams.get("tab") === "eksternal" ? "EKSTERNAL" : "INTERNAL";
  const setTab = (v: Jenis) => window.history.replaceState(null, "", "?tab=" + v.toLowerCase());
  const [cari, setCari] = React.useState("");
  const [data, setData] = React.useState<Surat[]>([]);
  const [memuat, setMemuat] = React.useState(true);
  const [menyimpan, setMenyimpan] = React.useState(false);
  const [buka, setBuka] = React.useState(false);
  const [detail, setDetail] = React.useState<Surat | null>(null);
  const [hapus, setHapus] = React.useState<Surat | null>(null);
  const [edit, setEdit] = React.useState<Surat | null>(null);
  const [arsip, setArsip] = React.useState<Surat | null>(null);

  const muat = React.useCallback(async () => {
    try {
      setData(await panggil<Surat[]>(API));
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setMemuat(false);
    }
  }, []);

  React.useEffect(() => {
    let aktif = true;
    panggil<Surat[]>(API)
      .then((hasil) => { if (aktif) setData(hasil); })
      .catch((e: Error) => { if (aktif) toast.error(e.message); })
      .finally(() => { if (aktif) setMemuat(false); });
    return () => { aktif = false; };
  }, []);

  const tahun = String(new Date().getFullYear());
  const kata = cari.trim().toLowerCase();
  const daftar = data.filter(
    (s) => s.jenis === tab && `${s.nomorSurat} ${s.namaAcara} ${s.kepada}`.toLowerCase().includes(kata)
  );
  const ringkasan = [
    { label: "Total Surat", nilai: data.length, Icon: Mail },
    { label: "Undangan Internal", nilai: data.filter((s) => s.jenis === "INTERNAL").length, Icon: Building2 },
    { label: "Undangan Eksternal", nilai: data.filter((s) => s.jenis === "EKSTERNAL").length, Icon: Send },
  ];


  const simpan = async (v: SuratUndanganFormValues) => {
    if (menyimpan) return;
    setMenyimpan(true);
    try {
      const hasil = await panggil<Surat>(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jenis: tab,
          isSisip: v.isSisip,
          tanggalManual: v.tanggalManual,
          kodeKlasifikasi: v.kodeKlasifikasi,
          sifat: v.sifat,
          kepada: v.kepada,
          tujuan: v.tujuan,
          catatan: v.catatan,
          useEsign: v.useEsign,
          namaAcara: v.namaAcara,
          tanggalAcara: v.tanggalAcara,
          waktu: v.waktu,
          tempat: v.tempat,
          jumlahLampiran: v.jumlahLampiran,
          acara: v.acara,
        }),
      });
      setBuka(false);
      toast.success(`Surat berhasil disimpan (${hasil.nomorSurat}).`);
      await muat();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setMenyimpan(false);
    }
  };

  const hapusSurat = async () => {
    if (!hapus) return;
    try {
      await panggil(`${API}/${hapus.id}`, { method: "DELETE" });
      toast.success("Surat dihapus.");
      await muat();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setHapus(null);
    }
  };

  const simpanEdit = async (v: SuratUndanganFormValues) => {
    if (!edit || menyimpan) return;
    setMenyimpan(true);
    try {
      await panggil(`${API}/${edit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jumlahLampiran: v.jumlahLampiran,
          kepada: v.kepada,
          tujuan: v.tujuan,
          catatan: v.catatan,
          namaAcara: v.namaAcara,
          tanggalAcara: v.tanggalAcara,
          waktu: v.waktu,
          tempat: v.tempat,
          acara: v.acara,
        }),
      });
      toast.success("Surat berhasil diperbarui.");
      setEdit(null);
      await muat();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <div className="grid gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2 text-primary"><Mail className="h-4 w-4" /></div>
          <div>
            <h1 className="text-lg font-semibold">Surat Undangan</h1>
            <p className="text-sm text-muted-foreground">Kelola undangan internal dan eksternal.</p>
          </div>
        </div>
        <Button onClick={() => setBuka(true)}>
          <Plus className="h-4 w-4" /> Tambah Surat
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {ringkasan.map(({ label, nilai, Icon }) => (
          <Card key={label} className="py-4">
            <CardContent className="flex items-center justify-between px-5">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                {memuat ? <div className="mt-1 h-7 w-10 animate-pulse rounded bg-muted" /> : <p className="text-2xl font-semibold">{nilai}</p>}
              </div>
              <Icon className="h-5 w-5 text-primary/60" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs value={tab} onValueChange={(v) => setTab(v as Jenis)}>
              <TabsList>
                <TabsTrigger className="text-sm px-4" value="INTERNAL"><Building2 className="h-4 w-4" /> Internal</TabsTrigger>
                <TabsTrigger className="text-sm px-4" value="EKSTERNAL"><Send className="h-4 w-4" /> Eksternal</TabsTrigger>
              </TabsList>
            </Tabs>
            <InputGroup className="w-full sm:w-72">
              <InputGroupAddon><Search className="h-4 w-4" /></InputGroupAddon>
              <InputGroupInput placeholder="Cari nomor, perihal, kepada..." value={cari} onChange={(e) => setCari(e.target.value)} />
            </InputGroup>
          </div>

          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader className="[&_th]:h-8 [&_th]:text-xs">
                <TableRow>
                  <TableHead className="w-12">No</TableHead>
                  <TableHead>Nomor Surat</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Perihal</TableHead>
                  <TableHead>Kepada</TableHead>
                  <TableHead>Sifat</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Arsip</TableHead>
                  <TableHead>Dokumen</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((s, i) => (
                  <TableRow key={s.id}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell className="min-w-32 whitespace-normal break-all font-mono text-xs">{s.nomorSurat}</TableCell>
                    <TableCell className="min-w-24 whitespace-normal">{formatTanggal(s.tanggalSurat)}</TableCell>
                    <TableCell className="max-w-60 truncate">{s.namaAcara}</TableCell>
                    <TableCell>{s.kepada}</TableCell>
                    <TableCell><SifatBadge sifat={s.sifat} /></TableCell>
                    <TableCell><StatusBadge status={s.status} /></TableCell>
                    <TableCell>
                      {s.arsipNamaFile ? (
                        <Button variant="outline" size="sm" className="h-7 w-auto cursor-pointer gap-1 rounded-full px-2 text-xs border-red-500/30 bg-red-500/10 text-red-600 hover:bg-red-500/20 hover:text-red-700" onClick={() => setArsip(s)}>
                          <FileText className="size-3" /> Lihat PDF
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" className="h-7 w-auto cursor-pointer gap-1 rounded-full px-2 text-xs border-dashed border-primary/50" onClick={() => setArsip(s)}>
                          <Upload className="size-3" /> Unggah
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" className="h-7 w-auto cursor-pointer gap-1 rounded-full px-2 text-xs border-blue-500/30 bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 hover:text-blue-700" onClick={() => downloadSuratUndanganWord(s.id)}>
                        <Download className="size-3" /> Word
                      </Button>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="cursor-pointer" aria-label="Aksi" />}>
                          <MoreHorizontal className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="flex min-w-48 flex-col gap-0.5 p-1.5">
                          <DropdownMenuItem className="cursor-pointer gap-3 px-3 py-2 text-sm" onClick={() => setDetail(s)}><Eye className="h-4 w-4" /> Lihat detail</DropdownMenuItem>
                          {s.status === "DRAFT" && (
                            <>
                              <DropdownMenuItem className="cursor-pointer gap-3 px-3 py-2 text-sm" onClick={() => setEdit(s)}><Pencil className="h-4 w-4" /> Edit</DropdownMenuItem>
                              <DropdownMenuItem className="cursor-pointer gap-3 px-3 py-2 text-sm" disabled={!!s.arsipNamaFile} onClick={() => setHapus(s)}><Trash2 className="h-4 w-4" /> Hapus surat</DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {memuat && <TableSkeleton lebar={["w-6", "w-32", "w-24", "w-40", "w-24", "w-16", "w-20", "w-24", "w-20", "w-10"]} />}
                {!memuat && daftar.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={10} className="h-40 text-center text-muted-foreground">
                      <Inbox className="mx-auto mb-2 h-8 w-8" />
                      {kata ? "Surat tidak ditemukan." : "Belum ada surat. Klik Tambah Surat."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={buka} onOpenChange={(o) => !menyimpan && setBuka(o)}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
          {buka && (
            <SuratUndanganForm
              mode="tambah"
              jenis={tab}
              tahunSurat={tahun}
              menyimpan={menyimpan}
              onSubmit={simpan}
              onBatal={() => setBuka(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      <DetailDialog surat={detail} onClose={() => setDetail(null)} />
      <Dialog open={!!edit} onOpenChange={(o) => !o && !menyimpan && setEdit(null)}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
          {edit && (
            <SuratUndanganForm
              key={edit.id}
              mode="edit"
              jenis={edit.jenis}
              tahunSurat={tahun}
              nomorSurat={edit.nomorSurat}
              initial={{
                sifat: edit.sifat,
                kepada: edit.kepada,
                namaAcara: edit.namaAcara,
                tujuan: edit.tujuan,
                catatan: edit.catatan ?? "",
                tanggalAcara: edit.tanggalAcara.slice(0, 10),
                waktu: edit.waktu,
                tempat: edit.tempat,
                jumlahLampiran: edit.jumlahLampiran ?? "",
                acara: edit.acara,
              }}
              menyimpan={menyimpan}
              onSubmit={simpanEdit}
              onBatal={() => setEdit(null)}
            />
          )}
        </DialogContent>
      </Dialog>
      <HapusDialog surat={hapus} onClose={() => setHapus(null)} onHapus={hapusSurat} />
      <SuratUndanganArsipDialog
        open={!!arsip}
        item={arsip}
        onOpenChange={(o) => !o && setArsip(null)}
        onSuccess={muat}
      />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <IsiHalaman />
    </Suspense>
  );
}
