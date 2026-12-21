"use client";

import * as React from "react";
import { getPegawai } from "@/modules/pegawai/services/pegawai.service";
import type { Pegawai } from "@/modules/pegawai/types/pegawai.type";
import {
  Check,
  ChevronsUpDown,
  Plus,
  Trash2,
  UserCheck,
  Users,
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

import masterPokData from "../data/master-kegiatan-pok-2027.json";

export interface KegiatanSkItem {
  id: string;
  masterId: string;
  namaKegiatan: string;
  bebanAnggaran: string;
  harga: string;
  satuan: string;
}

export interface MenimbangItem {
  id: string;
  isi: string;
}

export interface SuratKeputusanPayload {
  jenisSk: "sk_baru" | "perubahan_sk";
  skSebelumnya: string;
  isSisip: boolean;
  kegiatanList: KegiatanSkItem[];
  tentang: string;
  menimbangList: MenimbangItem[];
  memutuskanKesatu: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  tanggalSk: string;
  organikTerpilih: string[];
  mitraTerpilih: string[];
  organikDetail?: Array<{ nama: string; nip: string; jabatan: string }>;
  mitraDetail?: Array<{ nama: string; nik: string; pekerjaan: string }>;
  pembuatDaftar: string;
}

interface MasterPokItem {
  id: string;
  akun: string;
  fungsi: string;
  namaKegiatan: string;
  bebanAnggaran: string;
  volume: number;
  satuan: string;
  harga: string;
}

interface SuratKeputusanFormProps {
  tahunSurat: string;
  daftarSkSebelumnya: Array<{ nomor: string; perihal: string }>;
  onChange: (data: SuratKeputusanPayload) => void;
}

const MASTER_POK_ITEMS = masterPokData.kegiatan as MasterPokItem[];

const SATUAN_OPTIONS = [
  "Dok",
  "DOK",
  "O-B",
  "OB",
  "OJP",
  "O-P",
  "O-K",
  "RUTA",
  "EA",
  "SLS",
  "SGMEN",
  "EASLS",
  "Paket",
];

interface MitraOption {
  id?: string;
  nama: string;
  nik?: string | null;
  pekerjaan?: string | null;
}

const LABEL_MENIMBANG = [
  "Pertama",
  "Kedua",
  "Ketiga",
  "Keempat",
  "Kelima",
  "Keenam",
  "Ketujuh",
  "Kedelapan",
];

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function stripPrefixHonor(nama: string): string {
  return nama.replace(/^honor\s+/i, "").trim();
}

export function SuratKeputusanForm({
  tahunSurat,
  daftarSkSebelumnya,
  onChange,
}: SuratKeputusanFormProps) {
  const [jenisSk, setJenisSk] = React.useState<"sk_baru" | "perubahan_sk">(
    "sk_baru"
  );
  const [skSebelumnya, setSkSebelumnya] = React.useState("");
  const [isSisip, setIsSisip] = React.useState(false);
  const [openMasterIdx, setOpenMasterIdx] = React.useState<string | null>(null);

  const [kegiatanList, setKegiatanList] = React.useState<KegiatanSkItem[]>([
    {
      id: "keg-1",
      masterId: "",
      namaKegiatan: "",
      bebanAnggaran: "",
      harga: "",
      satuan: "Dok",
    },
  ]);

  const [tentang, setTentang] = React.useState("");
  const [tentangEdited, setTentangEdited] = React.useState(false);

  const [menimbangList, setMenimbangList] = React.useState<MenimbangItem[]>([
    {
      id: "men-1",
      isi: `bahwa dalam rangka kelancaran pelaksanaan kegiatan statistik di lingkungan Badan Pusat Statistik Kabupaten Pangandaran Tahun Anggaran ${tahunSurat || "2027"}, perlu menetapkan petugas pelaksana kegiatan dimaksud;`,
    },
    {
      id: "men-2",
      isi: "bahwa mereka yang namanya tercantum dalam lampiran Keputusan ini dipandang cakap dan mampu untuk melaksanakan tugas dimaksud;",
    },
  ]);

  const [memutuskanKesatu, setMemutuskanKesatu] = React.useState("");
  const [memutuskanEdited, setMemutuskanEdited] = React.useState(false);

  const [tanggalMulai, setTanggalMulai] = React.useState("");
  const [tanggalSelesai, setTanggalSelesai] = React.useState("");
  const [tanggalSk, setTanggalSk] = React.useState(getTodayISO());

  const [organikTerpilih, setOrganikTerpilih] = React.useState<string[]>([]);
  const [mitraTerpilih, setMitraTerpilih] = React.useState<string[]>([]);
  const [pembuatDaftar, setPembuatDaftar] = React.useState("");
  const [organikList, setOrganikList] = React.useState<Pegawai[]>([]);
  const [mitraList, setMitraList] = React.useState<MitraOption[]>([]);
  const [loadingOrganik, setLoadingOrganik] = React.useState(true);
  const [loadingMitra, setLoadingMitra] = React.useState(true);
  const [errorOrganik, setErrorOrganik] = React.useState("");
  const [errorMitra, setErrorMitra] = React.useState("");

  React.useEffect(() => {
    const controller = new AbortController();
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "";

    async function loadOrganik() {
      setLoadingOrganik(true);
      setErrorOrganik("");
      try {
        const all: Pegawai[] = [];
        let page = 1;
        let totalPages = 1;
        do {
          const res = await getPegawai({
            page,
            limit: 100,
            signal: controller.signal,
          });
          all.push(...(res.data || []));
          totalPages = res.pagination?.totalPages ?? 1;
          page += 1;
        } while (page <= totalPages && !controller.signal.aborted);
        if (controller.signal.aborted) return;
        setOrganikList(
          all
            .filter((item) => item.aktif)
            .sort((a, b) => a.nama.localeCompare(b.nama))
        );
      } catch (err) {
        if (controller.signal.aborted) return;
        setErrorOrganik(
          err instanceof Error ? err.message : "Gagal memuat data pegawai."
        );
      } finally {
        if (!controller.signal.aborted) setLoadingOrganik(false);
      }
    }

    async function loadMitra() {
      setLoadingMitra(true);
      setErrorMitra("");
      try {
        const res = await fetch(apiBase + "/api/mitra", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          signal: controller.signal,
        });
        const json = (await res.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          data?: MitraOption[];
        } | null;
        if (!res.ok || !json?.success) {
          throw new Error(json?.message || "Gagal memuat data mitra.");
        }
        if (controller.signal.aborted) return;
        setMitraList(json.data || []);
      } catch (err) {
        if (controller.signal.aborted) return;
        setErrorMitra(
          err instanceof Error ? err.message : "Gagal memuat data mitra."
        );
      } finally {
        if (!controller.signal.aborted) setLoadingMitra(false);
      }
    }

    void loadOrganik();
    void loadMitra();
    return () => controller.abort();
  }, []);

  const organikDetail = React.useMemo(
    () =>
      organikTerpilih.map((nama) => {
        const found = organikList.find((item) => item.nama === nama);
        return {
          nama,
          nip: found?.nipBaru || found?.nipLama || found?.nik || "",
          jabatan: found?.jabatan || "Pegawai Organik",
        };
      }),
    [organikTerpilih, organikList]
  );

  const mitraDetail = React.useMemo(
    () =>
      mitraTerpilih.map((nama) => {
        const found = mitraList.find((item) => item.nama === nama);
        return {
          nama,
          nik: found?.nik || "",
          pekerjaan: found?.pekerjaan || "Mitra Statistik",
        };
      }),
    [mitraTerpilih, mitraList]
  );

  React.useEffect(() => {
    onChange({
      jenisSk,
      skSebelumnya,
      isSisip,
      kegiatanList,
      tentang,
      menimbangList,
      memutuskanKesatu,
      tanggalMulai,
      tanggalSelesai,
      tanggalSk,
      organikTerpilih,
      mitraTerpilih,
      organikDetail,
      mitraDetail,
      pembuatDaftar,
    });
  }, [
    jenisSk,
    skSebelumnya,
    isSisip,
    kegiatanList,
    tentang,
    menimbangList,
    memutuskanKesatu,
    tanggalMulai,
    tanggalSelesai,
    tanggalSk,
    organikTerpilih,
    mitraTerpilih,
    organikDetail,
    mitraDetail,
    pembuatDaftar,
    onChange,
  ]);

  const syncAutoTexts = (updatedList: KegiatanSkItem[]) => {
    const namaBersihList = updatedList
      .map((item) => stripPrefixHonor(item.namaKegiatan))
      .filter(Boolean);

    if (namaBersihList.length === 0) return;

    const gabungan = Array.from(new Set(namaBersihList)).join(" dan ");
    const upperText = gabungan.toUpperCase();

    if (!tentangEdited) {
      setTentang(upperText);
    }
    if (!memutuskanEdited) {
      setMemutuskanKesatu(`${upperText} TAHUN ${tahunSurat || "2027"}`);
    }
  };

  const handleSelectMasterKegiatan = (index: number, masterId: string) => {
    const found = MASTER_POK_ITEMS.find((m) => m.id === masterId);
    if (!found) return;

    const next = [...kegiatanList];
    next[index] = {
      ...next[index],
      masterId: found.id,
      namaKegiatan: found.namaKegiatan,
      bebanAnggaran: found.bebanAnggaran,
      harga: found.harga,
      satuan: found.satuan,
    };
    setKegiatanList(next);
    setOpenMasterIdx(null);
    syncAutoTexts(next);
  };

  const handleUpdateKegiatanField = (
    index: number,
    field: keyof KegiatanSkItem,
    value: string
  ) => {
    const next = [...kegiatanList];
    next[index] = { ...next[index], [field]: value };
    setKegiatanList(next);
    if (field === "namaKegiatan") {
      syncAutoTexts(next);
    }
  };

  const handleAddKegiatan = () => {
    setKegiatanList((prev) => [
      ...prev,
      {
        id: `keg-${Date.now()}`,
        masterId: "",
        namaKegiatan: "",
        bebanAnggaran: "",
        harga: "",
        satuan: "Dok",
      },
    ]);
  };

  const handleRemoveKegiatan = (index: number) => {
    if (kegiatanList.length <= 1) return;
    const next = kegiatanList.filter((_, i) => i !== index);
    setKegiatanList(next);
    syncAutoTexts(next);
  };

  const handleAddMenimbang = () => {
    setMenimbangList((prev) => [
      ...prev,
      { id: `men-${Date.now()}`, isi: "" },
    ]);
  };

  const handleRemoveMenimbang = (index: number) => {
    if (menimbangList.length <= 1) return;
    setMenimbangList((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleOrganik = (nama: string) => {
    setOrganikTerpilih((prev) =>
      prev.includes(nama) ? prev.filter((n) => n !== nama) : [...prev, nama]
    );
  };

  const toggleMitra = (nama: string) => {
    setMitraTerpilih((prev) =>
      prev.includes(nama) ? prev.filter((n) => n !== nama) : [...prev, nama]
    );
  };

  return (
    <div className="grid gap-4">
      <div className="grid min-w-0 gap-1.5">
        <Label className="text-xs font-medium">
          Jenis SK <span className="text-destructive">*</span>
        </Label>
        <Select
          value={jenisSk}
          onValueChange={(val: string | null) =>
            val && setJenisSk(val as "sk_baru" | "perubahan_sk")
          }
        >
          <SelectTrigger className="h-9 w-full overflow-hidden focus:ring-primary">
            <SelectValue placeholder="Pilih Jenis SK">
              <span className="block min-w-0 flex-1 truncate text-left">
                {jenisSk === "sk_baru"
                  ? "SK Baru"
                  : "Perubahan SK (Mengubah SK Sebelumnya)"}
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sk_baru">SK Baru</SelectItem>
            <SelectItem value="perubahan_sk">
              Perubahan SK (Mengubah SK Sebelumnya)
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {jenisSk === "perubahan_sk" && (
        <div className="grid min-w-0 gap-1.5 rounded-md border border-primary/20 bg-primary/10 p-3">
          <Label className="text-xs font-medium text-foreground">
            SK Sebelumnya yang Diubah <span className="text-destructive">*</span>
          </Label>
          {daftarSkSebelumnya.length > 0 ? (
            <Select
              value={skSebelumnya}
              onValueChange={(val: string | null) => val && setSkSebelumnya(val)}
            >
              <SelectTrigger className="h-9 w-full bg-background">
                <SelectValue placeholder="Pilih nomor SK sebelumnya..." />
              </SelectTrigger>
              <SelectContent>
                {daftarSkSebelumnya.map((sk) => (
                  <SelectItem key={sk.nomor} value={sk.nomor}>
                    {sk.nomor} — {sk.perihal}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input
              placeholder="Contoh: 016/32180/KP.300/2027"
              value={skSebelumnya}
              onChange={(e) => setSkSebelumnya(e.target.value)}
              className="h-9 bg-background"
            />
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
        <div className="flex h-9 items-center space-x-2">
          <Checkbox
            id="sk-surat-sisip"
            checked={isSisip}
            onCheckedChange={(checked) => {
              const val = Boolean(checked);
              setIsSisip(val);
              if (!val) setTanggalSk(getTodayISO());
            }}
            className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
          />
          <Label
            htmlFor="sk-surat-sisip"
            className="cursor-pointer text-xs font-medium italic text-foreground"
          >
            Apakah termasuk Surat Sisip?
          </Label>
        </div>

        {isSisip && (
          <div className="grid min-w-0 gap-1.5">
            <Label htmlFor="sk-tanggal-sisip" className="text-xs font-medium">
              Tanggal Surat <span className="text-destructive">*</span>
            </Label>
            <Input
              id="sk-tanggal-sisip"
              type="date"
              value={tanggalSk}
              onChange={(e) => setTanggalSk(e.target.value)}
              className="h-9 w-full bg-background focus-visible:ring-primary"
            />
          </div>
        )}
      </div>

      <div className="grid gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-xs font-medium">
            Kegiatan dan pembebanan <span className="text-destructive">*</span>
          </Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddKegiatan}
            className="h-7 gap-1 border-primary/30 text-xs text-primary hover:bg-primary/10"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah kegiatan
          </Button>
        </div>

        <div className="grid gap-3">
          {kegiatanList.map((item, idx) => {
            const selectedMaster = MASTER_POK_ITEMS.find(
              (m) => m.id === item.masterId
            );
            const isPopoverOpen = openMasterIdx === item.id;

            return (
              <div
                key={item.id}
                className="grid gap-3 rounded-lg border border-border bg-muted/40 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">
                    Kegiatan {idx + 1}
                  </span>
                  {kegiatanList.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveKegiatan(idx)}
                      className="text-muted-foreground transition-colors hover:text-destructive"
                      title="Hapus kegiatan"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <Popover
                  open={isPopoverOpen}
                  onOpenChange={(open) =>
                    setOpenMasterIdx(open ? item.id : null)
                  }
                >
                  <PopoverTrigger
                    role="combobox"
                    aria-expanded={isPopoverOpen}
                    className="inline-flex h-9 w-full min-w-0 items-center justify-between overflow-hidden rounded-md border border-input bg-background px-3 py-2 text-left text-xs font-normal shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {selectedMaster ? (
                      <span className="block min-w-0 flex-1 truncate text-foreground">
                        {selectedMaster.namaKegiatan}
                      </span>
                    ) : (
                      <span className="truncate text-muted-foreground">
                        Pilih kegiatan dari master (POK T.A. 2027)
                      </span>
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </PopoverTrigger>

                  <PopoverContent
                    align="start"
                    className="w-[340px] p-0 sm:w-[640px]"
                  >
                    <Command>
                      <CommandInput placeholder="Cari nama kegiatan, survei, atau kode MAK..." />
                      <CommandList className="max-h-72">
                        <CommandEmpty>
                          Kegiatan POK tidak ditemukan.
                        </CommandEmpty>
                        <CommandGroup heading="RKK Satker BPS Kab. Pangandaran T.A. 2027 (690693)">
                          {MASTER_POK_ITEMS.map((m) => {
                            const isSelected = item.masterId === m.id;
                            return (
                              <CommandItem
                                key={m.id}
                                value={`${m.namaKegiatan} ${m.bebanAnggaran} ${m.fungsi}`}
                                onSelect={() =>
                                  handleSelectMasterKegiatan(idx, m.id)
                                }
                                className={cn(
                                  "flex items-start justify-between gap-2 py-2 text-xs aria-selected:bg-primary/10 aria-selected:text-primary",
                                  isSelected &&
                                    "bg-primary/15 font-medium text-primary"
                                )}
                              >
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <p className="leading-snug">
                                    {m.namaKegiatan}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                                    <Badge
                                      variant="outline"
                                      className="border-primary/30 font-mono text-[10px] text-primary"
                                    >
                                      {m.bebanAnggaran}
                                    </Badge>
                                    <span>• {m.fungsi}</span>
                                    <span>
                                      • Rp{" "}
                                      {Number(m.harga).toLocaleString("id-ID")}/
                                      {m.satuan}
                                    </span>
                                  </div>
                                </div>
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="grid min-w-0 gap-1">
                    <Label className="text-[11px] font-medium">
                      Nama Kegiatan <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      placeholder="Nama kegiatan..."
                      value={item.namaKegiatan}
                      onChange={(e) =>
                        handleUpdateKegiatanField(
                          idx,
                          "namaKegiatan",
                          e.target.value
                        )
                      }
                      className="h-9 bg-background text-xs"
                    />
                  </div>

                  <div className="grid min-w-0 gap-1">
                    <Label className="text-[11px] font-medium">
                      Beban Anggaran <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      placeholder="Contoh: 054.01.GG.2906.BMA.006.005.A.521213"
                      value={item.bebanAnggaran}
                      onChange={(e) =>
                        handleUpdateKegiatanField(
                          idx,
                          "bebanAnggaran",
                          e.target.value
                        )
                      }
                      className="h-9 bg-background font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="grid min-w-0 gap-1">
                    <Label className="text-[11px] font-medium">
                      Harga <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      type="number"
                      min={0}
                      placeholder="Contoh: 66000"
                      value={item.harga}
                      onChange={(e) =>
                        handleUpdateKegiatanField(idx, "harga", e.target.value)
                      }
                      className="h-9 bg-background text-xs"
                    />
                  </div>

                  <div className="grid min-w-0 gap-1">
                    <Label className="text-[11px] font-medium">
                      Satuan <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={item.satuan}
                      onValueChange={(val: string | null) =>
                        val && handleUpdateKegiatanField(idx, "satuan", val)
                      }
                    >
                      <SelectTrigger className="h-9 w-full bg-background text-xs">
                        <SelectValue placeholder="Pilih satuan">
                          <span>{item.satuan || "Pilih satuan"}</span>
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {SATUAN_OPTIONS.map((sat) => (
                          <SelectItem key={sat} value={sat}>
                            {sat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid min-w-0 gap-1.5">
        <Label htmlFor="sk-tentang" className="text-xs font-medium">
          Tentang <span className="text-destructive">*</span>
        </Label>
        <p className="text-[11px] italic text-muted-foreground">
          Terisi otomatis dari kegiatan yang dipilih (tanpa kata
          &quot;Honor&quot;), dan tetap dapat diedit manual.
        </p>
        <Textarea
          id="sk-tentang"
          rows={2}
          placeholder="Contoh: PETUGAS PENDATAAN LAPANGAN SUSENAS MARET..."
          value={tentang}
          onChange={(e) => {
            setTentangEdited(true);
            setTentang(e.target.value.toUpperCase());
          }}
          className="w-full resize-y uppercase focus-visible:ring-primary"
        />
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-xs font-medium">
            Menimbang <span className="text-destructive">*</span>
          </Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddMenimbang}
            className="h-7 gap-1 border-primary/30 text-xs text-primary hover:bg-primary/10"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah
          </Button>
        </div>

        <div className="grid gap-2.5">
          {menimbangList.map((men, idx) => (
            <div key={men.id} className="grid gap-1">
              <div className="flex items-center justify-between">
                <Label className="text-[11px] font-medium text-foreground">
                  {LABEL_MENIMBANG[idx] ?? `Poin ${idx + 1}`}{" "}
                  <span className="text-destructive">*</span>
                </Label>
                {menimbangList.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMenimbang(idx)}
                    className="text-[11px] font-medium text-destructive hover:underline"
                  >
                    Hapus
                  </button>
                )}
              </div>
              <Textarea
                rows={2}
                placeholder={`Isi pertimbangan ${
                  LABEL_MENIMBANG[idx]?.toLowerCase() ?? "tambahan"
                }...`}
                value={men.isi}
                onChange={(e) => {
                  const next = [...menimbangList];
                  next[idx] = { ...next[idx], isi: e.target.value };
                  setMenimbangList(next);
                }}
                className="w-full resize-y text-xs focus-visible:ring-primary"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="grid min-w-0 gap-1.5">
        <Label htmlFor="sk-memutuskan" className="text-xs font-medium">
          Memutuskan Kesatu <span className="text-destructive">*</span>
        </Label>
        <p className="text-[11px] text-muted-foreground">
          Contoh: PETUGAS [NAMA KEGIATAN] TAHUN [TAHUN]. Isian otomatis
          menggunakan HURUF KAPITAL dan dapat diedit.
        </p>
        <Textarea
          id="sk-memutuskan"
          rows={2}
          placeholder="PETUGAS [NAMA KEGIATAN] TAHUN 2027"
          value={memutuskanKesatu}
          onChange={(e) => {
            setMemutuskanEdited(true);
            setMemutuskanKesatu(e.target.value.toUpperCase());
          }}
          className="w-full resize-y uppercase focus-visible:ring-primary"
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="sk-tgl-mulai" className="text-xs font-medium">
            Tanggal Mulai Kegiatan <span className="text-destructive">*</span>
          </Label>
          <Input
            id="sk-tgl-mulai"
            type="date"
            value={tanggalMulai}
            onChange={(e) => setTanggalMulai(e.target.value)}
            className="h-9 w-full focus-visible:ring-primary"
          />
          <p className="text-[11px] leading-snug text-muted-foreground">
            Tanggal mulai kegiatan harus sama atau setelah tanggal penetapan SK.
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="sk-tgl-selesai" className="text-xs font-medium">
            Tanggal Selesai <span className="text-destructive">*</span>
          </Label>
          <Input
            id="sk-tgl-selesai"
            type="date"
            min={tanggalMulai || undefined}
            value={tanggalSelesai}
            onChange={(e) => setTanggalSelesai(e.target.value)}
            className="h-9 w-full focus-visible:ring-primary"
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="sk-tgl-penetapan" className="text-xs font-medium">
            Tanggal SK <span className="text-destructive">*</span>
          </Label>
          <Input
            id="sk-tgl-penetapan"
            type="date"
            disabled={!isSisip}
            value={tanggalSk}
            onChange={(e) => setTanggalSk(e.target.value)}
            className="h-9 w-full disabled:cursor-not-allowed disabled:bg-muted/50 focus-visible:ring-primary"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label className="flex items-center gap-1.5 text-xs font-medium">
            <UserCheck className="h-3.5 w-3.5 text-primary" />
            Organik ({organikTerpilih.length} dipilih)
          </Label>
          <div className="max-h-36 overflow-y-auto rounded-md border border-border bg-card p-2">
            {loadingOrganik ? (
              <p className="px-1.5 py-2 text-xs text-muted-foreground">Memuat pegawai organik...</p>
            ) : errorOrganik ? (
              <p className="px-1.5 py-2 text-xs text-destructive">{errorOrganik}</p>
            ) : organikList.length === 0 ? (
              <p className="px-1.5 py-2 text-xs text-muted-foreground">Belum ada data pegawai aktif.</p>
            ) : (
              organikList.map((item) => {
                const checked = organikTerpilih.includes(item.nama);
                return (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-center space-x-2 rounded px-1.5 py-1 text-xs hover:bg-muted/50"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleOrganik(item.nama)}
                      className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                    />
                    <span className="min-w-0 flex-1 truncate text-foreground">
                      {item.nama}
                      {item.jabatan ? (
                        <span className="ml-1 text-[10px] text-muted-foreground">({item.jabatan})</span>
                      ) : null}
                    </span>
                  </label>
                );
              })
            )}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Pilih minimal salah satu Organik atau Mitra Statistik.
          </p>
        </div>

        <div className="grid gap-1.5">
          <Label className="flex items-center gap-1.5 text-xs font-medium">
            <Users className="h-3.5 w-3.5 text-primary" />
            Mitra Statistik ({mitraTerpilih.length} dipilih)
          </Label>
          <div className="max-h-36 overflow-y-auto rounded-md border border-border bg-card p-2">
            {loadingMitra ? (
              <p className="px-1.5 py-2 text-xs text-muted-foreground">Memuat data mitra...</p>
            ) : errorMitra ? (
              <p className="px-1.5 py-2 text-xs text-destructive">{errorMitra}</p>
            ) : mitraList.length === 0 ? (
              <p className="px-1.5 py-2 text-xs text-muted-foreground">Belum ada data mitra.</p>
            ) : (
              mitraList.map((item, idx) => {
                const checked = mitraTerpilih.includes(item.nama);
                return (
                  <label
                    key={item.id || item.nama + "-" + idx}
                    className="flex cursor-pointer items-center space-x-2 rounded px-1.5 py-1 text-xs hover:bg-muted/50"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleMitra(item.nama)}
                      className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                    />
                    <span className="truncate text-foreground">{item.nama}</span>
                  </label>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="grid min-w-0 gap-1.5">
        <Label className="text-xs font-medium">
          Pembuat Daftar <span className="text-destructive">*</span>
        </Label>
        <p className="text-[11px] text-muted-foreground">
          Pilih dari master Organik; tidak harus menjadi anggota yang dipilih di
          atas.
        </p>
        <Select
          value={pembuatDaftar}
          onValueChange={(val: string | null) => val && setPembuatDaftar(val)}
        >
          <SelectTrigger className="h-9 w-full overflow-hidden focus:ring-primary">
            <SelectValue placeholder="Pilih Pembuat Daftar (Organik)">
              <span className="block min-w-0 flex-1 truncate text-left">
                {pembuatDaftar || "Pilih Pembuat Daftar (Organik)"}
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {loadingOrganik ? (
              <div className="px-2 py-1.5 text-xs text-muted-foreground">Memuat pegawai...</div>
            ) : errorOrganik ? (
              <div className="px-2 py-1.5 text-xs text-destructive">{errorOrganik}</div>
            ) : organikList.length === 0 ? (
              <div className="px-2 py-1.5 text-xs text-muted-foreground">Tidak ada pegawai aktif.</div>
            ) : (
              organikList.map((item) => (
                <SelectItem key={item.id} value={item.nama}>
                  {item.nama}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
