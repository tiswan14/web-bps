"use client";

import * as React from "react";
import {
  CalendarClock,
  Check,
  ChevronsUpDown,
  Plus,
  Trash2,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getPegawai } from "@/modules/pegawai/services/pegawai.service";
import type { Pegawai } from "@/modules/pegawai/types/pegawai.type";

import klasifikasiData from "../data/klasifikasi-arsip-bps.json";

export interface SubkodeItem {
  kode: string;
  kode_lengkap: string;
  uraian: string;
  level: number;
}

export interface KodeUtamaItem {
  kode: string;
  nama: string;
  deskripsi: string;
  kategori: string;
  subkode: SubkodeItem[];
}

export interface BarangPersediaanItem {
  id: string;
  namaBarang: string;
  kodeBarang: string;
  satuan: string;
  vol: string;
}

export interface BarangBmnItem {
  id: string;
  jenisKodeBarang: string;
  merk: string;
  type: string;
  tahunPerolehan: string;
  nup: string;
}

export type JenisSerahTerima = "persediaan" | "bmn";

export interface SerahTerimaBmnPayload {
  isSisip: boolean;
  tanggalManual: string;
  jenisSerahTerima: JenisSerahTerima;
  namaPihakPertama: string;
  nipPihakPertama: string;
  jabatanPihakPertama: string;
  namaPihakKedua: string;
  nipPihakKedua: string;
  jabatanPihakKedua: string;
  barangPersediaan: BarangPersediaanItem[];
  barangBmn: BarangBmnItem[];
  kodeUtama: string;
  subkode: string;
  kodeKlasifikasi: string;
  catatan: string;
  useEsign: boolean;
}

interface SerahTerimaBmnFormProps {
  tahunSurat: string;
  onChange: (data: SerahTerimaBmnPayload) => void;
}

const BULAN_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function getTodayWIBISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatTanggalIndoFromISO(iso: string): string {
  if (!iso) return "-";
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.getDate()} ${BULAN_ID[date.getMonth()]} ${date.getFullYear()}`;
}

export function SerahTerimaBmnForm({
  tahunSurat,
  onChange,
}: SerahTerimaBmnFormProps) {
  const todayISO = React.useMemo(() => getTodayWIBISO(), []);

  const [pegawaiList, setPegawaiList] = React.useState<Pegawai[]>([]);
  const [loadingPegawai, setLoadingPegawai] = React.useState(true);

  const [subkodeOpen, setSubkodeOpen] = React.useState(false);
  const [isSisip, setIsSisip] = React.useState(false);
  const [tanggalManual, setTanggalManual] = React.useState(todayISO);
  const [jenisSerahTerima, setJenisSerahTerima] =
    React.useState<JenisSerahTerima>("persediaan");

  const [organikPertamaId, setOrganikPertamaId] = React.useState("");
  const [namaPihakPertama, setNamaPihakPertama] = React.useState("");
  const [nipPihakPertama, setNipPihakPertama] = React.useState("");
  const [jabatanPihakPertama, setJabatanPihakPertama] = React.useState("");

  const [organikKeduaId, setOrganikKeduaId] = React.useState("");
  const [namaPihakKedua, setNamaPihakKedua] = React.useState("");
  const [nipPihakKedua, setNipPihakKedua] = React.useState("");
  const [jabatanPihakKedua, setJabatanPihakKedua] = React.useState("");

  const [barangPersediaan, setBarangPersediaan] = React.useState<
    BarangPersediaanItem[]
  >([
    {
      id: "pers-1",
      namaBarang: "",
      kodeBarang: "",
      satuan: "",
      vol: "",
    },
  ]);

  const [barangBmn, setBarangBmn] = React.useState<BarangBmnItem[]>([
    {
      id: "bmn-1",
      jenisKodeBarang: "",
      merk: "",
      type: "",
      tahunPerolehan: "",
      nup: "",
    },
  ]);

  const [kodeUtama, setKodeUtama] = React.useState("");
  const [subkode, setSubkode] = React.useState("");
  const [catatan, setCatatan] = React.useState("");
  const [useEsign, setUseEsign] = React.useState(false);

  React.useEffect(() => {
    const controller = new AbortController();
    async function loadOrganik() {
      setLoadingPegawai(true);
      try {
        const res = await getPegawai({
          page: 1,
          limit: 100,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        const aktifSorted = (res.data || [])
          .filter((item) => item.aktif)
          .sort((a, b) => a.nama.localeCompare(b.nama));
        setPegawaiList(aktifSorted);
      } catch {
        // biarkan input manual tetap bisa diisi jika gagal fetch
      } finally {
        if (!controller.signal.aborted) {
          setLoadingPegawai(false);
        }
      }
    }
    loadOrganik();
    return () => controller.abort();
  }, []);

  const daftarKlasifikasi = klasifikasiData.klasifikasi as KodeUtamaItem[];

  const selectedKodeObj = React.useMemo(
    () => daftarKlasifikasi.find((item) => item.kode === kodeUtama),
    [daftarKlasifikasi, kodeUtama]
  );

  const selectedSubkodeObj = React.useMemo(
    () => selectedKodeObj?.subkode.find((sub) => sub.kode === subkode),
    [selectedKodeObj, subkode]
  );

  React.useEffect(() => {
    const kodeKlasifikasi = selectedSubkodeObj
      ? selectedSubkodeObj.kode_lengkap || selectedSubkodeObj.kode
      : "";

    onChange({
      isSisip,
      tanggalManual,
      jenisSerahTerima,
      namaPihakPertama,
      nipPihakPertama,
      jabatanPihakPertama,
      namaPihakKedua,
      nipPihakKedua,
      jabatanPihakKedua,
      barangPersediaan,
      barangBmn,
      kodeUtama,
      subkode,
      kodeKlasifikasi,
      catatan,
      useEsign,
    });
  }, [
    isSisip,
    tanggalManual,
    jenisSerahTerima,
    namaPihakPertama,
    nipPihakPertama,
    jabatanPihakPertama,
    namaPihakKedua,
    nipPihakKedua,
    jabatanPihakKedua,
    barangPersediaan,
    barangBmn,
    kodeUtama,
    subkode,
    selectedSubkodeObj,
    catatan,
    useEsign,
    onChange,
  ]);

  const handleSelectOrganikPertama = (val: string) => {
    setOrganikPertamaId(val);
    const found = pegawaiList.find((o) => o.id === val);
    if (found) {
      setNamaPihakPertama(found.nama);
      setNipPihakPertama(found.nipBaru || found.nipLama || "");
      setJabatanPihakPertama(found.jabatan || "");
    }
  };

  const handleSelectOrganikKedua = (val: string) => {
    setOrganikKeduaId(val);
    const found = pegawaiList.find((o) => o.id === val);
    if (found) {
      setNamaPihakKedua(found.nama);
      setNipPihakKedua(found.nipBaru || found.nipLama || "");
      setJabatanPihakKedua(found.jabatan || "");
    }
  };

  const handleKodeUtamaChange = (val: string) => {
    setKodeUtama(val);
    setSubkode("");
  };

  const addPersediaanRow = () => {
    setBarangPersediaan((prev) => [
      ...prev,
      {
        id: `pers-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        namaBarang: "",
        kodeBarang: "",
        satuan: "",
        vol: "",
      },
    ]);
  };

  const updatePersediaanRow = (
    id: string,
    field: keyof Omit<BarangPersediaanItem, "id">,
    value: string
  ) => {
    setBarangPersediaan((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const removePersediaanRow = (id: string) => {
    setBarangPersediaan((prev) =>
      prev.length > 1 ? prev.filter((row) => row.id !== id) : prev
    );
  };

  const addBmnRow = () => {
    setBarangBmn((prev) => [
      ...prev,
      {
        id: `bmn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        jenisKodeBarang: "",
        merk: "",
        type: "",
        tahunPerolehan: "",
        nup: "",
      },
    ]);
  };

  const updateBmnRow = (
    id: string,
    field: keyof Omit<BarangBmnItem, "id">,
    value: string
  ) => {
    setBarangBmn((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const removeBmnRow = (id: string) => {
    setBarangBmn((prev) =>
      prev.length > 1 ? prev.filter((row) => row.id !== id) : prev
    );
  };

  const selectedOrgPertama = pegawaiList.find((o) => o.id === organikPertamaId);
  const selectedOrgKedua = pegawaiList.find((o) => o.id === organikKeduaId);

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
        <div className="flex h-9 items-center space-x-2">
          <Checkbox
            id="st-surat-sisip"
            checked={isSisip}
            onCheckedChange={(checked) => {
              const val = Boolean(checked);
              setIsSisip(val);
              if (val && !tanggalManual) {
                setTanggalManual(todayISO);
              }
            }}
            className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
          />
          <Label
            htmlFor="st-surat-sisip"
            className="cursor-pointer text-xs font-medium italic text-foreground"
          >
            Apakah termasuk Surat Sisip?
          </Label>
        </div>

        {isSisip && (
          <div className="grid min-w-0 gap-1.5">
            <Label htmlFor="st-tanggal-manual" className="text-xs font-medium">
              Tanggal Surat <span className="text-destructive">*</span>
            </Label>
            <Input
              id="st-tanggal-manual"
              type="date"
              min={`${tahunSurat}-01-01`}
              max={todayISO}
              value={tanggalManual}
              onChange={(e) => setTanggalManual(e.target.value)}
              className="h-9 w-full bg-background focus-visible:ring-primary"
            />
          </div>
        )}
      </div>

      <div className="grid gap-2">
        <Label className="text-xs font-medium">Formulir Serah Terima</Label>
        <div className="grid grid-cols-2 rounded-lg border bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => setJenisSerahTerima("persediaan")}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-all",
              jenisSerahTerima === "persediaan"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Barang Persediaan
          </button>
          <button
            type="button"
            onClick={() => setJenisSerahTerima("bmn")}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-all",
              jenisSerahTerima === "bmn"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Barang Milik Negara (BMN)
          </button>
        </div>
      </div>

      {jenisSerahTerima === "persediaan" ? (
        <>
          <div className="grid grid-cols-1 gap-4 rounded-lg border p-3.5 sm:grid-cols-2">
            <div className="grid gap-3">
              <div className="grid min-w-0 gap-1.5">
                <Label className="text-xs font-medium">
                  Pilih dari Master Organik
                </Label>
                <Select
                  value={organikPertamaId}
                  onValueChange={(val: string | null) =>
                    val && handleSelectOrganikPertama(val)
                  }
                  disabled={loadingPegawai}
                >
                  <SelectTrigger className="h-9 w-full overflow-hidden focus:ring-primary">
                    <SelectValue
                      placeholder={
                        loadingPegawai
                          ? "Memuat data pegawai..."
                          : "Pilih nama pegawai"
                      }
                    >
                      {selectedOrgPertama ? (
                        <span className="block min-w-0 flex-1 truncate text-left">
                          {selectedOrgPertama.nama}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">
                          {loadingPegawai
                            ? "Memuat data pegawai..."
                            : "Pilih nama pegawai"}
                        </span>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {pegawaiList.map((org) => (
                      <SelectItem key={org.id} value={org.id}>
                        {org.nama}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid min-w-0 gap-1.5">
                <Label
                  htmlFor="st-nama-pertama"
                  className="text-xs font-medium"
                >
                  Nama Pihak Pertama <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="st-nama-pertama"
                  value={namaPihakPertama}
                  onChange={(e) => setNamaPihakPertama(e.target.value)}
                  className="h-9 w-full focus-visible:ring-primary"
                />
              </div>

              <div className="grid min-w-0 gap-1.5">
                <Label htmlFor="st-nip-pertama" className="text-xs font-medium">
                  NIP Pihak Pertama <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="st-nip-pertama"
                  value={nipPihakPertama}
                  onChange={(e) => setNipPihakPertama(e.target.value)}
                  className="h-9 w-full focus-visible:ring-primary"
                />
              </div>

              <div className="grid min-w-0 gap-1.5">
                <Label
                  htmlFor="st-jabatan-pertama"
                  className="text-xs font-medium"
                >
                  Jabatan Pihak Pertama{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="st-jabatan-pertama"
                  value={jabatanPihakPertama}
                  onChange={(e) => setJabatanPihakPertama(e.target.value)}
                  className="h-9 w-full focus-visible:ring-primary"
                />
              </div>
            </div>

            <div className="grid gap-3">
              <div className="grid min-w-0 gap-1.5">
                <Label className="text-xs font-medium">
                  Pilih dari Master Organik
                </Label>
                <Select
                  value={organikKeduaId}
                  onValueChange={(val: string | null) =>
                    val && handleSelectOrganikKedua(val)
                  }
                  disabled={loadingPegawai}
                >
                  <SelectTrigger className="h-9 w-full overflow-hidden focus:ring-primary">
                    <SelectValue
                      placeholder={
                        loadingPegawai
                          ? "Memuat data pegawai..."
                          : "Pilih nama pegawai"
                      }
                    >
                      {selectedOrgKedua ? (
                        <span className="block min-w-0 flex-1 truncate text-left">
                          {selectedOrgKedua.nama}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">
                          {loadingPegawai
                            ? "Memuat data pegawai..."
                            : "Pilih nama pegawai"}
                        </span>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {pegawaiList.map((org) => (
                      <SelectItem key={org.id} value={org.id}>
                        {org.nama}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid min-w-0 gap-1.5">
                <Label htmlFor="st-nama-kedua" className="text-xs font-medium">
                  Nama Pihak Kedua <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="st-nama-kedua"
                  value={namaPihakKedua}
                  onChange={(e) => setNamaPihakKedua(e.target.value)}
                  className="h-9 w-full focus-visible:ring-primary"
                />
              </div>

              <div className="grid min-w-0 gap-1.5">
                <Label htmlFor="st-nip-kedua" className="text-xs font-medium">
                  NIP Pihak Kedua <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="st-nip-kedua"
                  value={nipPihakKedua}
                  onChange={(e) => setNipPihakKedua(e.target.value)}
                  className="h-9 w-full focus-visible:ring-primary"
                />
              </div>

              <div className="grid min-w-0 gap-1.5">
                <Label
                  htmlFor="st-jabatan-kedua"
                  className="text-xs font-medium"
                >
                  Jabatan Pihak Kedua{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="st-jabatan-kedua"
                  value={jabatanPihakKedua}
                  onChange={(e) => setJabatanPihakKedua(e.target.value)}
                  className="h-9 w-full focus-visible:ring-primary"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Daftar barang persediaan
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Satu baris di formulir menjadi satu baris pada tabel dokumen.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addPersediaanRow}
                className="h-8 gap-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Barang
              </Button>
            </div>

            <div className="overflow-x-auto rounded-md border">
              <table className="w-full min-w-[540px] text-xs">
                <thead className="border-b bg-muted/50 text-left font-medium text-muted-foreground">
                  <tr>
                    <th className="px-2.5 py-2">Nama Barang</th>
                    <th className="px-2.5 py-2">Kode Barang</th>
                    <th className="px-2.5 py-2">Satuan</th>
                    <th className="w-24 px-2.5 py-2">Vol (unit)</th>
                    <th className="w-10 px-2 py-2 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {barangPersediaan.map((item) => (
                    <tr key={item.id}>
                      <td className="p-1.5">
                        <Input
                          value={item.namaBarang}
                          onChange={(e) =>
                            updatePersediaanRow(
                              item.id,
                              "namaBarang",
                              e.target.value
                            )
                          }
                          placeholder="Nama barang"
                          className="h-8 text-xs focus-visible:ring-primary"
                        />
                      </td>
                      <td className="p-1.5">
                        <Input
                          value={item.kodeBarang}
                          onChange={(e) =>
                            updatePersediaanRow(
                              item.id,
                              "kodeBarang",
                              e.target.value
                            )
                          }
                          placeholder="Kode"
                          className="h-8 text-xs focus-visible:ring-primary"
                        />
                      </td>
                      <td className="p-1.5">
                        <Input
                          value={item.satuan}
                          onChange={(e) =>
                            updatePersediaanRow(
                              item.id,
                              "satuan",
                              e.target.value
                            )
                          }
                          placeholder="Rim / Buah"
                          className="h-8 text-xs focus-visible:ring-primary"
                        />
                      </td>
                      <td className="p-1.5">
                        <Input
                          type="number"
                          min="1"
                          value={item.vol}
                          onChange={(e) =>
                            updatePersediaanRow(item.id, "vol", e.target.value)
                          }
                          placeholder="0"
                          className="h-8 text-xs focus-visible:ring-primary"
                        />
                      </td>
                      <td className="p-1.5 text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={barangPersediaan.length <= 1}
                          onClick={() => removePersediaanRow(item.id)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          title="Hapus baris"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-3 rounded-lg border p-3.5">
            <div className="grid min-w-0 gap-1.5">
              <Label className="text-xs font-medium">
                Pilih dari Master Organik
              </Label>
              <Select
                value={organikKeduaId}
                onValueChange={(val: string | null) =>
                  val && handleSelectOrganikKedua(val)
                }
                disabled={loadingPegawai}
              >
                <SelectTrigger className="h-9 w-full overflow-hidden focus:ring-primary">
                  <SelectValue
                    placeholder={
                      loadingPegawai
                        ? "Memuat data pegawai..."
                        : "Pilih nama pegawai"
                    }
                  >
                    {selectedOrgKedua ? (
                      <span className="block min-w-0 flex-1 truncate text-left">
                        {selectedOrgKedua.nama}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">
                        {loadingPegawai
                          ? "Memuat data pegawai..."
                          : "Pilih nama pegawai"}
                      </span>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  {pegawaiList.map((org) => (
                    <SelectItem key={org.id} value={org.id}>
                      {org.nama}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="grid min-w-0 gap-1.5">
                <Label
                  htmlFor="st-bmn-nama-kedua"
                  className="text-xs font-medium"
                >
                  Nama Pihak Kedua <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="st-bmn-nama-kedua"
                  value={namaPihakKedua}
                  onChange={(e) => setNamaPihakKedua(e.target.value)}
                  className="h-9 w-full focus-visible:ring-primary"
                />
              </div>

              <div className="grid min-w-0 gap-1.5">
                <Label
                  htmlFor="st-bmn-nip-kedua"
                  className="text-xs font-medium"
                >
                  NIP Pihak Kedua <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="st-bmn-nip-kedua"
                  value={nipPihakKedua}
                  onChange={(e) => setNipPihakKedua(e.target.value)}
                  className="h-9 w-full focus-visible:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="grid min-w-0 gap-1.5">
                <Label
                  htmlFor="st-bmn-jabatan-kedua"
                  className="text-xs font-medium"
                >
                  Jabatan Pihak Kedua{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="st-bmn-jabatan-kedua"
                  value={jabatanPihakKedua}
                  onChange={(e) => setJabatanPihakKedua(e.target.value)}
                  className="h-9 w-full focus-visible:ring-primary"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Daftar barang milik negara
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Satu baris di formulir menjadi satu baris pada tabel dokumen.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addBmnRow}
                className="h-8 gap-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Barang
              </Button>
            </div>

            <div className="overflow-x-auto rounded-md border">
              <table className="w-full min-w-[680px] text-xs">
                <thead className="border-b bg-muted/50 text-left font-medium text-muted-foreground">
                  <tr>
                    <th className="px-2.5 py-2">Jenis / Kode Barang</th>
                    <th className="px-2.5 py-2">Merk</th>
                    <th className="px-2.5 py-2">Type</th>
                    <th className="w-32 px-2.5 py-2">Tahun Perolehan</th>
                    <th className="w-24 px-2.5 py-2">NUP</th>
                    <th className="w-10 px-2 py-2 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {barangBmn.map((item) => (
                    <tr key={item.id}>
                      <td className="p-1.5">
                        <Input
                          value={item.jenisKodeBarang}
                          onChange={(e) =>
                            updateBmnRow(
                              item.id,
                              "jenisKodeBarang",
                              e.target.value
                            )
                          }
                          placeholder="Laptop / 3100102001"
                          className="h-8 text-xs focus-visible:ring-primary"
                        />
                      </td>
                      <td className="p-1.5">
                        <Input
                          value={item.merk}
                          onChange={(e) =>
                            updateBmnRow(item.id, "merk", e.target.value)
                          }
                          placeholder="Merk"
                          className="h-8 text-xs focus-visible:ring-primary"
                        />
                      </td>
                      <td className="p-1.5">
                        <Input
                          value={item.type}
                          onChange={(e) =>
                            updateBmnRow(item.id, "type", e.target.value)
                          }
                          placeholder="Type"
                          className="h-8 text-xs focus-visible:ring-primary"
                        />
                      </td>
                      <td className="p-1.5">
                        <Input
                          value={item.tahunPerolehan}
                          onChange={(e) =>
                            updateBmnRow(
                              item.id,
                              "tahunPerolehan",
                              e.target.value
                            )
                          }
                          placeholder="2026"
                          className="h-8 text-xs focus-visible:ring-primary"
                        />
                      </td>
                      <td className="p-1.5">
                        <Input
                          value={item.nup}
                          onChange={(e) =>
                            updateBmnRow(item.id, "nup", e.target.value)
                          }
                          placeholder="NUP"
                          className="h-8 text-xs focus-visible:ring-primary"
                        />
                      </td>
                      <td className="p-1.5 text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={barangBmn.length <= 1}
                          onClick={() => removeBmnRow(item.id)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          title="Hapus baris"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid min-w-0 gap-1.5">
          <Label className="text-xs font-medium">
            Kode Arsip <span className="text-destructive">*</span>
          </Label>
          <Select
            value={kodeUtama}
            onValueChange={(val: string | null) =>
              val && handleKodeUtamaChange(val)
            }
          >
            <SelectTrigger className="h-9 w-full overflow-hidden focus:ring-primary">
              <SelectValue placeholder="Pilih kode arsip">
                {selectedKodeObj ? (
                  <span className="block min-w-0 flex-1 truncate text-left">
                    [{selectedKodeObj.kode}] {selectedKodeObj.nama}
                  </span>
                ) : (
                  <span className="text-muted-foreground">
                    Pilih kode arsip
                  </span>
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {daftarKlasifikasi.map((item) => (
                <SelectItem key={item.kode} value={item.kode}>
                  <span className="font-mono font-semibold text-primary">
                    [{item.kode}]
                  </span>{" "}
                  {item.nama}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid min-w-0 gap-1.5">
          <Label className="text-xs font-medium">
            Subkode / Klasifikasi <span className="text-destructive">*</span>
          </Label>
          <Popover open={subkodeOpen} onOpenChange={setSubkodeOpen}>
            <PopoverTrigger
              role="combobox"
              aria-expanded={subkodeOpen}
              disabled={!selectedKodeObj}
              className="inline-flex h-9 w-full min-w-0 items-center justify-between overflow-hidden rounded-md border border-input bg-background px-3 py-2 text-left text-sm font-normal shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              {selectedSubkodeObj ? (
                <span className="block min-w-0 flex-1 truncate">
                  <span className="font-mono font-semibold text-primary">
                    [{selectedSubkodeObj.kode}]
                  </span>{" "}
                  {selectedSubkodeObj.uraian}
                </span>
              ) : (
                <span className="truncate text-muted-foreground">
                  Pilih subkode
                </span>
              )}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </PopoverTrigger>

            <PopoverContent
              align="end"
              className="w-[340px] p-0 sm:w-[420px]"
            >
              <Command>
                <CommandInput placeholder="Cari subkode atau uraian..." />
                <CommandList className="max-h-72">
                  <CommandEmpty>Subkode tidak ditemukan.</CommandEmpty>
                  <CommandGroup
                    heading={`${selectedKodeObj?.kode} — ${selectedKodeObj?.nama}`}
                  >
                    {selectedKodeObj?.subkode.map((sub) => {
                      const isSelected = subkode === sub.kode;
                      return (
                        <CommandItem
                          key={sub.kode}
                          value={`${sub.kode} ${sub.kode_lengkap} ${sub.uraian}`}
                          onSelect={() => {
                            setSubkode(sub.kode);
                            setSubkodeOpen(false);
                          }}
                          className={cn(
                            "flex items-start gap-2 py-2 text-xs leading-relaxed aria-selected:bg-primary/10 aria-selected:text-primary",
                            sub.level === 1 && "pl-3 font-semibold",
                            sub.level === 2 && "pl-7",
                            sub.level === 3 && "pl-11 text-muted-foreground",
                            isSelected &&
                              "bg-primary/15 font-medium text-primary"
                          )}
                        >
                          <Badge
                            variant={isSelected ? "default" : "outline"}
                            className={cn(
                              "mt-0.5 shrink-0 font-mono text-[10px]",
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : "border-primary/30 text-primary"
                            )}
                          >
                            {sub.kode}
                          </Badge>
                          <span className="flex-1">{sub.uraian}</span>
                          {isSelected && (
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          )}
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <div className="flex h-9 items-center space-x-2 pt-4 sm:pt-6">
          <Checkbox
            id="st-use-esign"
            checked={useEsign}
            onCheckedChange={(checked) => setUseEsign(Boolean(checked))}
            className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
          />
          <Label
            htmlFor="st-use-esign"
            className="cursor-pointer text-xs font-medium text-foreground"
          >
            Apakah menggunakan eTTD / e-sign?
          </Label>
        </div>

        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="st-catatan" className="text-xs font-medium">
            Catatan
          </Label>
          <Textarea
            id="st-catatan"
            rows={2}
            placeholder="Catatan (opsional)..."
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            className="min-h-[36px] w-full resize-y focus-visible:ring-primary"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-xs">
        <CalendarClock className="h-4 w-4 shrink-0 text-primary" />
        {isSisip ? (
          <p className="text-muted-foreground">
            Tanggal surat manual:{" "}
            <strong className="font-semibold text-foreground">
              {formatTanggalIndoFromISO(tanggalManual)}
            </strong>
            . Pilih tanggal dalam tahun berjalan, tidak melewati hari ini (WIB).
          </p>
        ) : (
          <p className="text-muted-foreground">
            Tanggal surat:{" "}
            <strong className="font-semibold text-foreground">
              {formatTanggalIndoFromISO(todayISO)}
            </strong>{" "}
            — Tanggal diisi otomatis saat disimpan.
          </p>
        )}
      </div>
    </div>
  );
}
