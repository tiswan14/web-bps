"use client";

import * as React from "react";
import { getPegawai } from "@/modules/pegawai/services/pegawai.service";
import type { Pegawai } from "@/modules/pegawai/types/pegawai.type";
import { CalendarClock, Check, ChevronsUpDown, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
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

export interface SuratPerintahTugasPayload {
  isSisip: boolean;
  tanggalManual: string;
  isiSurat: string;
  organikTerpilih: string[];
  mitraTerpilih: string[];
  organikDetail?: Array<{ nama: string; nip: string; jabatan: string }>;
  mitraDetail?: Array<{ nama: string; nik: string; pekerjaan: string }>;
  sifat: string;
  perihal: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  tempatTujuan: string;
  pembebananBiaya: string;
  useEsign: boolean;
  catatan: string;
}

interface SuratPerintahTugasFormProps {
  tahunSurat: string;
  onChange: (data: SuratPerintahTugasPayload) => void;
}

const SIFAT_SPT_OPTIONS = [
  { value: "B", label: "Biasa (B)" },
  { value: "T", label: "Terbatas (T)" },
  { value: "R", label: "Rahasia (R)" },
];

interface MitraOption {
  id?: string;
  nama: string;
  nik?: string | null;
  pekerjaan?: string | null;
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

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatTanggalIndoFromISO(iso: string): string {
  if (!iso) return "-";
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.getDate()} ${BULAN_ID[date.getMonth()]} ${date.getFullYear()}`;
}

export function SuratPerintahTugasForm({
  tahunSurat,
  onChange,
}: SuratPerintahTugasFormProps) {
  const todayISO = React.useMemo(() => getTodayISO(), []);

  const [isSisip, setIsSisip] = React.useState(false);
  const [tanggalManual, setTanggalManual] = React.useState(todayISO);
  const [isiSurat, setIsiSurat] = React.useState("");

  const [organikOpen, setOrganikOpen] = React.useState(false);
  const [mitraOpen, setMitraOpen] = React.useState(false);
  const [organikTerpilih, setOrganikTerpilih] = React.useState<string[]>([]);
  const [mitraTerpilih, setMitraTerpilih] = React.useState<string[]>([]);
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

  const organikNamaList = React.useMemo(
    () => Array.from(new Set(organikList.map((item) => item.nama))),
    [organikList]
  );

  const mitraNamaList = React.useMemo(
    () => Array.from(new Set(mitraList.map((item) => item.nama))),
    [mitraList]
  );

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

  const [sifat, setSifat] = React.useState("");
  const [perihal, setPerihal] = React.useState("");
  const [tanggalMulai, setTanggalMulai] = React.useState("");
  const [tanggalSelesai, setTanggalSelesai] = React.useState("");
  const [tempatTujuan, setTempatTujuan] = React.useState("");
  const [pembebananBiaya, setPembebananBiaya] = React.useState("");
  const [useEsign, setUseEsign] = React.useState(false);
  const [catatan, setCatatan] = React.useState("");

  const selectedSifatObj = React.useMemo(
    () => SIFAT_SPT_OPTIONS.find((item) => item.value === sifat),
    [sifat]
  );

  React.useEffect(() => {
    onChange({
      isSisip,
      tanggalManual,
      isiSurat,
      organikTerpilih,
      mitraTerpilih,
      organikDetail,
      mitraDetail,
      sifat,
      perihal,
      tanggalMulai,
      tanggalSelesai,
      tempatTujuan,
      pembebananBiaya,
      useEsign,
      catatan,
    });
  }, [
    isSisip,
    tanggalManual,
    isiSurat,
    organikTerpilih,
    mitraTerpilih,
    organikDetail,
    mitraDetail,
    sifat,
    perihal,
    tanggalMulai,
    tanggalSelesai,
    tempatTujuan,
    pembebananBiaya,
    useEsign,
    catatan,
    onChange,
  ]);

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
      {(loadingOrganik || loadingMitra || errorOrganik || errorMitra) && (
        <div className="rounded-md border border-border bg-muted/40 px-3 py-2 text-[11px] space-y-0.5">
          {(loadingOrganik || loadingMitra) && (
            <p className="text-muted-foreground">Memuat daftar pegawai &amp; mitra dari server...</p>
          )}
          {errorOrganik && <p className="text-destructive">Organik: {errorOrganik}</p>}
          {errorMitra && <p className="text-destructive">Mitra: {errorMitra}</p>}
        </div>
      )}
      {/* Row 1: Checkbox Surat Sisip & Tanggal Surat sejajar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
        <div className="flex h-9 items-center space-x-2">
          <Checkbox
            id="spt-surat-sisip"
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
            htmlFor="spt-surat-sisip"
            className="cursor-pointer text-xs font-medium italic text-foreground"
          >
            Apakah termasuk Surat Sisip?
          </Label>
        </div>

        {isSisip && (
          <div className="grid min-w-0 gap-1.5">
            <Label htmlFor="spt-tanggal-sisip" className="text-xs font-medium">
              Tanggal Surat <span className="text-destructive">*</span>
            </Label>
            <Input
              id="spt-tanggal-sisip"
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

      {/* Row 2: Isi Surat */}
      <div className="grid min-w-0 gap-1.5">
        <Label htmlFor="spt-isi-surat" className="text-xs font-medium">
          Isi Surat <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="spt-isi-surat"
          rows={3}
          placeholder="Isi Surat..."
          value={isiSurat}
          onChange={(e) => setIsiSurat(e.target.value)}
          className="w-full resize-y focus-visible:ring-primary"
        />
      </div>

      {/* Row 3: Grid 2 Kolom - Organik & Mitra */}
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        {/* Organik */}
        <div className="grid min-w-0 gap-1.5">
          <Label className="text-xs font-medium">Organik</Label>
          <Popover open={organikOpen} onOpenChange={setOrganikOpen}>
            <PopoverTrigger
              role="combobox"
              aria-expanded={organikOpen}
              className="inline-flex h-9 w-full min-w-0 items-center justify-between overflow-hidden rounded-md border border-input bg-background px-3 py-2 text-left text-sm font-normal shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {organikTerpilih.length > 0 ? (
                <span className="block min-w-0 flex-1 truncate text-foreground">
                  {organikTerpilih.length} Organik dipilih
                </span>
              ) : (
                <span className="truncate text-muted-foreground">
                  Pilih Organik
                </span>
              )}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </PopoverTrigger>
            <PopoverContent align="start" className="w-[300px] p-0 sm:w-[340px]">
              <Command>
                <CommandInput placeholder="Cari nama organik..." />
                <CommandList className="max-h-56">
                  <CommandEmpty>Organik tidak ditemukan.</CommandEmpty>
                  <CommandGroup>
                    {organikNamaList.map((nama) => {
                      const isSelected = organikTerpilih.includes(nama);
                      return (
                        <CommandItem
                          key={nama}
                          value={nama}
                          onSelect={() => toggleOrganik(nama)}
                          className={cn(
                            "flex items-center justify-between py-2 text-xs aria-selected:bg-primary/10 aria-selected:text-primary",
                            isSelected && "bg-primary/10 font-medium text-primary"
                          )}
                        >
                          <span className="truncate">{nama}</span>
                          {isSelected && (
                            <Check className="h-4 w-4 shrink-0 text-primary" />
                          )}
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          {organikTerpilih.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {organikTerpilih.map((nama) => (
                <Badge
                  key={nama}
                  variant="secondary"
                  className="gap-1 bg-primary/10 text-[11px] font-normal text-primary hover:bg-primary/20"
                >
                  <span className="max-w-[180px] truncate">{nama}</span>
                  <button
                    type="button"
                    onClick={() => toggleOrganik(nama)}
                    className="rounded-full hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Mitra */}
        <div className="grid min-w-0 gap-1.5">
          <Label className="text-xs font-medium">Mitra</Label>
          <Popover open={mitraOpen} onOpenChange={setMitraOpen}>
            <PopoverTrigger
              role="combobox"
              aria-expanded={mitraOpen}
              className="inline-flex h-9 w-full min-w-0 items-center justify-between overflow-hidden rounded-md border border-input bg-background px-3 py-2 text-left text-sm font-normal shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {mitraTerpilih.length > 0 ? (
                <span className="block min-w-0 flex-1 truncate text-foreground">
                  {mitraTerpilih.length} Mitra dipilih
                </span>
              ) : (
                <span className="truncate text-muted-foreground">
                  Pilih Mitra
                </span>
              )}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[300px] p-0 sm:w-[340px]">
              <Command>
                <CommandInput placeholder="Cari nama mitra..." />
                <CommandList className="max-h-56">
                  <CommandEmpty>Mitra tidak ditemukan.</CommandEmpty>
                  <CommandGroup>
                    {mitraNamaList.map((nama) => {
                      const isSelected = mitraTerpilih.includes(nama);
                      return (
                        <CommandItem
                          key={nama}
                          value={nama}
                          onSelect={() => toggleMitra(nama)}
                          className={cn(
                            "flex items-center justify-between py-2 text-xs aria-selected:bg-primary/10 aria-selected:text-primary",
                            isSelected && "bg-primary/10 font-medium text-primary"
                          )}
                        >
                          <span className="truncate">{nama}</span>
                          {isSelected && (
                            <Check className="h-4 w-4 shrink-0 text-primary" />
                          )}
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          {mitraTerpilih.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {mitraTerpilih.map((nama) => (
                <Badge
                  key={nama}
                  variant="secondary"
                  className="gap-1 bg-primary/10 text-[11px] font-normal text-primary hover:bg-primary/20"
                >
                  <span className="max-w-[180px] truncate">{nama}</span>
                  <button
                    type="button"
                    onClick={() => toggleMitra(nama)}
                    className="rounded-full hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 4: Grid 2 Kolom - Sifat (3 opsi) & Perihal */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid min-w-0 gap-1.5">
          <Label className="text-xs font-medium">
            Sifat <span className="text-destructive">*</span>
          </Label>
          <Select
            value={sifat}
            onValueChange={(val: string | null) => val && setSifat(val)}
          >
            <SelectTrigger className="h-9 w-full overflow-hidden focus:ring-primary">
              <SelectValue placeholder="Pilih sifat surat">
                {selectedSifatObj ? (
                  <span className="block min-w-0 flex-1 truncate text-left">
                    {selectedSifatObj.label}
                  </span>
                ) : (
                  <span className="text-muted-foreground">
                    Pilih sifat surat
                  </span>
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SIFAT_SPT_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="spt-perihal" className="text-xs font-medium">
            Perihal <span className="text-destructive">*</span>
          </Label>
          <Input
            id="spt-perihal"
            placeholder="Perihal surat"
            value={perihal}
            onChange={(e) => setPerihal(e.target.value)}
            className="h-9 w-full focus-visible:ring-primary"
          />
        </div>
      </div>

      {/* Row 5: Grid 2 Kolom - Tanggal Mulai & Tanggal Selesai */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="spt-tgl-mulai" className="text-xs font-medium">
            Tanggal Mulai <span className="text-destructive">*</span>
          </Label>
          <Input
            id="spt-tgl-mulai"
            type="date"
            value={tanggalMulai}
            onChange={(e) => setTanggalMulai(e.target.value)}
            className="h-9 w-full focus-visible:ring-primary"
          />
        </div>

        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="spt-tgl-selesai" className="text-xs font-medium">
            Tanggal Selesai <span className="text-destructive">*</span>
          </Label>
          <Input
            id="spt-tgl-selesai"
            type="date"
            min={tanggalMulai || undefined}
            value={tanggalSelesai}
            onChange={(e) => setTanggalSelesai(e.target.value)}
            className="h-9 w-full focus-visible:ring-primary"
          />
        </div>
      </div>

      {/* Row 6: Grid 2 Kolom - Tempat Tujuan & Pembebanan Biaya */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="spt-tempat-tujuan" className="text-xs font-medium">
            Tempat Tujuan <span className="text-destructive">*</span>
          </Label>
          <Input
            id="spt-tempat-tujuan"
            placeholder="Tempat Tujuan..."
            value={tempatTujuan}
            onChange={(e) => setTempatTujuan(e.target.value)}
            className="h-9 w-full focus-visible:ring-primary"
          />
        </div>

        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="spt-pembebanan" className="text-xs font-medium">
            Pembebanan Biaya
          </Label>
          <Input
            id="spt-pembebanan"
            placeholder="Pembebanan Biaya (opsional)"
            value={pembebananBiaya}
            onChange={(e) => setPembebananBiaya(e.target.value)}
            className="h-9 w-full focus-visible:ring-primary"
          />
        </div>
      </div>

      {/* Row 7: Grid 2 Kolom - Checkbox eTTD & Catatan */}
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <div className="flex items-center space-x-2 pt-1 sm:pt-6">
          <Checkbox
            id="spt-use-esign"
            checked={useEsign}
            onCheckedChange={(checked) => setUseEsign(Boolean(checked))}
            className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
          />
          <Label
            htmlFor="spt-use-esign"
            className="cursor-pointer text-xs font-medium text-foreground"
          >
            Apakah menggunakan eTTD / e-sign?
          </Label>
        </div>

        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="spt-catatan" className="text-xs font-medium">
            Catatan
          </Label>
          <Textarea
            id="spt-catatan"
            rows={2}
            placeholder="Catatan (opsional)..."
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            className="min-h-[38px] w-full resize-y focus-visible:ring-primary"
          />
        </div>
      </div>

      {/* Row 8: Info Tanggal Surat */}
      <div className="flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-xs">
        <CalendarClock className="h-4 w-4 shrink-0 text-primary" />
        {isSisip ? (
          <p className="text-muted-foreground">
            Tanggal surat manual:{" "}
            <strong className="font-semibold text-foreground">
              {formatTanggalIndoFromISO(tanggalManual)}
            </strong>
            . Pilih tanggal dalam tahun berjalan, tidak melewati hari ini.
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
