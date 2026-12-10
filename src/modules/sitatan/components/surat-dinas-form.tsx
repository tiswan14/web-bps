"use client";

import * as React from "react";
import { CalendarClock, Check, ChevronsUpDown } from "lucide-react";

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

export interface SuratDinasPayload {
  isSisip: boolean;
  tanggalManual: string;
  isiSurat: string;
  kodeUtama: string;
  subkode: string;
  kodeKlasifikasi: string;
  sifat: string;
  perihal: string;
  kepada: string;
  catatan: string;
  useEsign: boolean;
}

interface SuratDinasFormProps {
  tahunSurat: string;
  onChange: (data: SuratDinasPayload) => void;
}

const SIFAT_OPTIONS = [
  { value: "B", label: "Biasa (B)" },
  { value: "T", label: "Terbatas (T)" },
  { value: "R", label: "Rahasia (R)" },
  { value: "SR", label: "Sangat Rahasia (SR)" },
];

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

export function SuratDinasForm({
  tahunSurat,
  onChange,
}: SuratDinasFormProps) {
  const todayISO = React.useMemo(() => getTodayISO(), []);

  const [subkodeOpen, setSubkodeOpen] = React.useState(false);
  const [isSisip, setIsSisip] = React.useState(false);
  const [tanggalManual, setTanggalManual] = React.useState(todayISO);
  const [isiSurat, setIsiSurat] = React.useState("");
  const [kodeUtama, setKodeUtama] = React.useState("PS");
  const [subkode, setSubkode] = React.useState("");
  const [sifat, setSifat] = React.useState("");
  const [perihal, setPerihal] = React.useState("");
  const [kepada, setKepada] = React.useState("");
  const [catatan, setCatatan] = React.useState("");
  const [useEsign, setUseEsign] = React.useState(false);

  const daftarKlasifikasi = klasifikasiData.klasifikasi as KodeUtamaItem[];

  const selectedKodeObj = React.useMemo(
    () => daftarKlasifikasi.find((item) => item.kode === kodeUtama),
    [daftarKlasifikasi, kodeUtama]
  );

  const selectedSubkodeObj = React.useMemo(
    () => selectedKodeObj?.subkode.find((sub) => sub.kode === subkode),
    [selectedKodeObj, subkode]
  );

  const selectedSifatObj = React.useMemo(
    () => SIFAT_OPTIONS.find((item) => item.value === sifat),
    [sifat]
  );

  React.useEffect(() => {
    const kodeKlasifikasi = selectedSubkodeObj
      ? selectedSubkodeObj.kode_lengkap || selectedSubkodeObj.kode
      : "";

    onChange({
      isSisip,
      tanggalManual,
      isiSurat,
      kodeUtama,
      subkode,
      kodeKlasifikasi,
      sifat,
      perihal,
      kepada,
      catatan,
      useEsign,
    });
  }, [
    isSisip,
    tanggalManual,
    isiSurat,
    kodeUtama,
    subkode,
    selectedSubkodeObj,
    sifat,
    perihal,
    kepada,
    catatan,
    useEsign,
    onChange,
  ]);

  const handleKodeUtamaChange = (val: string) => {
    setKodeUtama(val);
    setSubkode("");
  };

  return (
    <div className="grid gap-4">
      {/* Checkbox Surat Sisip & Tanggal Surat sejajar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
        <div className="flex h-9 items-center space-x-2">
          <Checkbox
            id="sd-surat-sisip"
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
            htmlFor="sd-surat-sisip"
            className="cursor-pointer text-xs font-medium italic text-foreground"
          >
            Apakah termasuk Surat Sisip?
          </Label>
        </div>

        {isSisip && (
          <div className="grid min-w-0 gap-1.5">
            <Label htmlFor="sd-tanggal-manual" className="text-xs font-medium">
              Tanggal Surat <span className="text-destructive">*</span>
            </Label>
            <Input
              id="sd-tanggal-manual"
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

      {/* Isi Surat */}
      <div className="grid min-w-0 gap-1.5">
        <Label htmlFor="sd-isi-surat" className="text-xs font-medium">
          Isi Surat <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="sd-isi-surat"
          rows={3}
          placeholder="Isi Surat..."
          value={isiSurat}
          onChange={(e) => setIsiSurat(e.target.value)}
          className="w-full resize-y focus-visible:ring-primary"
        />
      </div>

      {/* Grid 2 Kolom: Kode Arsip & Subkode / Klasifikasi */}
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

      {/* Grid 2 Kolom: Sifat & Perihal */}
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
              {SIFAT_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="sd-perihal" className="text-xs font-medium">
            Perihal <span className="text-destructive">*</span>
          </Label>
          <Input
            id="sd-perihal"
            placeholder="Perihal surat"
            value={perihal}
            onChange={(e) => setPerihal(e.target.value)}
            className="h-9 w-full focus-visible:ring-primary"
          />
        </div>
      </div>

      {/* Grid 2 Kolom: Kepada & Catatan */}
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="sd-kepada" className="text-xs font-medium">
            Kepada <span className="text-destructive">*</span>
          </Label>
          <Input
            id="sd-kepada"
            placeholder="Nama atau instansi penerima"
            value={kepada}
            onChange={(e) => setKepada(e.target.value)}
            className="h-9 w-full focus-visible:ring-primary"
          />
        </div>

        <div className="grid min-w-0 gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="sd-catatan" className="text-xs font-medium">
              Catatan
            </Label>
            <div className="flex items-center space-x-1.5">
              <Checkbox
                id="sd-use-esign"
                checked={useEsign}
                onCheckedChange={(checked) => setUseEsign(Boolean(checked))}
                className="h-3.5 w-3.5 border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
              />
              <Label
                htmlFor="sd-use-esign"
                className="cursor-pointer text-[11px] font-normal text-muted-foreground"
              >
                Gunakan eTTD / e-sign
              </Label>
            </div>
          </div>
          <Textarea
            id="sd-catatan"
            rows={2}
            placeholder="Catatan (opsional)..."
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            className="min-h-[36px] w-full resize-y focus-visible:ring-primary"
          />
        </div>
      </div>

      {/* Info Tanggal */}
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
