"use client";

import { ClipboardCheck, MapPin, Package, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export type DetailBast = {
  nomorSurat: string; tanggalSurat: string; status: string; lokasi: string;
  namaPertama: string; jabatanPertama: string; namaKedua: string; jabatanKedua: string;
  barang: { kode_barang: string; nama_barang: string; jumlah?: number; satuan?: string; keterangan?: string; nup?: number; merk?: string; tahun?: number; kondisi?: string }[];
};

export function BeritaAcaraDetailDialog({ data, onClose, bmn }: { data: DetailBast | null; onClose: () => void; bmn?: boolean }) {
  return (
    <Dialog open={!!data} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
        {data && (
          <>
            <div className="flex gap-3 border-b bg-primary/5 p-5 pr-12">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><ClipboardCheck className="size-5" /></div>
              <div className="min-w-0 space-y-1">
                <DialogTitle className="text-base font-semibold">Detail Berita Acara</DialogTitle>
                <DialogDescription className="break-all font-mono text-xs">{data.nomorSurat}</DialogDescription>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className={`rounded-full px-2 py-0.5 font-medium ${data.status === "DRAFT" ? "bg-amber-500/10 text-amber-600" : "bg-emerald-500/10 text-emerald-600"}`}>
                    {data.status === "DRAFT" ? "Draft" : "Diarsipkan"}
                  </span>
                  <span className="text-muted-foreground">{new Date(data.tanggalSurat).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 overflow-y-auto p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { label: "Pihak Pertama", nama: data.namaPertama, jabatan: data.jabatanPertama },
                  { label: "Pihak Kedua", nama: data.namaKedua, jabatan: data.jabatanKedua },
                ].map((x) => (
                  <div key={x.label} className="flex gap-3 rounded-xl border bg-muted/40 p-3">
                    <User className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{x.label}</p>
                      <p className="text-sm font-medium">{x.nama}</p>
                      <p className="text-xs text-muted-foreground">{x.jabatan}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 text-sm">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Lokasi serah terima</p>
                  <p className="font-medium">{data.lokasi}</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="flex items-center gap-2 text-sm font-semibold"><Package className="size-4" /> Daftar Barang ({data.barang.length})</p>
                <div className="overflow-x-auto rounded-md border">
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="w-10">No</TableHead>
                        <TableHead>Nama Barang</TableHead>
                        {(bmn ? ["NUP", "Merk / Tipe / SN", "Tahun", "Kondisi"] : ["Jumlah", "Satuan", "Keterangan"]).map((h) => <TableHead key={h}>{h}</TableHead>)}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.barang.map((b, i) => (
                        <TableRow key={`${b.kode_barang}-${i}`}>
                          <TableCell>{i + 1}</TableCell>
                          <TableCell className="whitespace-normal">
                            <p className="font-medium">{b.nama_barang}</p>
                            <p className="font-mono text-xs text-muted-foreground">{b.kode_barang}</p>
                          </TableCell>
                          {(bmn ? [b.nup, b.merk, b.tahun, b.kondisi] : [b.jumlah, b.satuan, b.keterangan || "-"]).map((x, n) => <TableCell key={n} className="whitespace-normal">{x}</TableCell>)}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t bg-muted/40 p-4">
              <Button variant="outline" onClick={onClose}>Tutup</Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
