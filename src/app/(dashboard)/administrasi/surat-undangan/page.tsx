"use client";

import * as React from "react";
import { toast } from "sonner";
import { Building2, Eye, Inbox, Mail, MoreHorizontal, Plus, Save, Search, Send, Trash2 } from "lucide-react";

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { SuratUndanganEksternForm } from "@/modules/surat-undangan/components/surat-undangan-ekstern-form";
import {
  SuratUndanganInternForm,
  type SuratUndanganInternPayload as Payload,
} from "@/modules/surat-undangan/components/surat-undangan-intern-form";

type Jenis = "Intern" | "Ekstern";
type Surat = Payload & { id: number; jenis: Jenis; nomor: string; tanggal: string };

const SIFAT: Record<string, string> = { B: "Biasa", T: "Terbatas", R: "Rahasia", SR: "Sangat Rahasia" };

export default function SuratUndanganPage() {
  const [tab, setTab] = React.useState<Jenis>("Intern");
  const [cari, setCari] = React.useState("");
  const [buka, setBuka] = React.useState(false);
  const [data, setData] = React.useState<Surat[]>([]);
  const [payload, setPayload] = React.useState<Payload | null>(null);
  const [detail, setDetail] = React.useState<Surat | null>(null);
  const [hapus, setHapus] = React.useState<Surat | null>(null);
  const nomorUrut = React.useRef(0);

  const tahun = String(new Date().getFullYear());
  const kata = cari.trim().toLowerCase();
  const daftar = data.filter(
    (s) => s.jenis === tab && `${s.nomor} ${s.perihal} ${s.kepada}`.toLowerCase().includes(kata)
  );
  const ringkasan = [
    { label: "Total Surat", nilai: data.length, Icon: Mail },
    { label: "Undangan Internal", nilai: data.filter((s) => s.jenis === "Intern").length, Icon: Building2 },
    { label: "Undangan Eksternal", nilai: data.filter((s) => s.jenis === "Ekstern").length, Icon: Send },
  ];

  const simpan = () => {
    const p = payload;
    if (!p) return;
    const hariIni = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

    if (p.isSisip && !p.tanggalManual) return toast.error("Tanggal Surat wajib diisi untuk Surat Sisip.");
    if (p.isSisip && p.tanggalManual > hariIni) return toast.error("Tanggal Surat Sisip tidak boleh melewati hari ini.");
    if (!p.isiSurat.trim()) return toast.error("Isi Surat wajib diisi.");
    if (!p.kodeKlasifikasi) return toast.error("Silakan pilih Subkode / Klasifikasi arsip.");
    if (!p.sifat) return toast.error("Silakan pilih Sifat surat.");
    if (!p.perihal.trim()) return toast.error("Perihal wajib diisi.");
    if (!p.kepada.trim()) return toast.error("Kepada wajib diisi.");

    const tgl = new Date(`${p.isSisip ? p.tanggalManual : hariIni}T00:00:00`);
    nomorUrut.current += 1;
    const urut = String(nomorUrut.current).padStart(3, "0");
    const nomor = `${p.sifat}-${urut}${p.isSisip ? ".1" : ""}/32180/${p.kodeKlasifikasi}/${tgl.getFullYear()}`;
    const tanggal = tgl.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

    setData([{ ...p, id: Date.now(), jenis: tab, nomor, tanggal }, ...data]);
    setBuka(false);
    toast.success(`Surat berhasil disimpan (${nomor}).`);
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
        <Button onClick={() => { setPayload(null); setBuka(true); }}>
          <Plus className="h-4 w-4" /> Tambah Surat
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {ringkasan.map(({ label, nilai, Icon }) => (
          <Card key={label} className="py-4">
            <CardContent className="flex items-center justify-between px-5">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-2xl font-semibold">{nilai}</p>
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
                <TabsTrigger className="text-xs" value="Intern"><Building2 className="h-4 w-4" /> Internal</TabsTrigger>
                <TabsTrigger className="text-xs" value="Ekstern"><Send className="h-4 w-4" /> Eksternal</TabsTrigger>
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
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((s, i) => (
                  <TableRow key={s.id}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell className="font-mono text-xs">{s.nomor}</TableCell>
                    <TableCell>{s.tanggal}</TableCell>
                    <TableCell className="max-w-60 truncate">{s.perihal}</TableCell>
                    <TableCell>{s.kepada}</TableCell>
                    <TableCell><Badge variant="secondary">{SIFAT[s.sifat]}</Badge></TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Aksi" />}>
                          <MoreHorizontal className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setDetail(s)}><Eye className="h-4 w-4" /> Lihat detail</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setHapus(s)}><Trash2 className="h-4 w-4" /> Hapus</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {daftar.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-40 text-center text-muted-foreground">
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

      <Dialog open={buka} onOpenChange={setBuka}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Tambah Undangan {tab}al</DialogTitle>
            <DialogDescription>Isian bertanda * wajib diisi.</DialogDescription>
          </DialogHeader>
          <Separator />
          {tab === "Intern" ? (
            <SuratUndanganInternForm tahunSurat={tahun} onChange={setPayload} />
          ) : (
            <SuratUndanganEksternForm tahunSurat={tahun} onChange={setPayload} />
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setBuka(false)}>Batal</Button>
            <Button onClick={simpan}><Save className="h-4 w-4" /> Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{detail?.perihal}</DialogTitle>
            <DialogDescription>{detail?.nomor}</DialogDescription>
          </DialogHeader>
          <Separator />
          <dl className="grid gap-3 text-sm">
            {[["Tanggal", detail?.tanggal], ["Kepada", detail?.kepada], ["Isi Surat", detail?.isiSurat], ["Catatan", detail?.catatan || "-"]].map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="whitespace-pre-wrap">{v}</dd>
              </div>
            ))}
          </dl>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!hapus} onOpenChange={(o) => !o && setHapus(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus surat ini?</AlertDialogTitle>
            <AlertDialogDescription>{hapus?.nomor}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setData(data.filter((s) => s.id !== hapus?.id)); setHapus(null); }}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
