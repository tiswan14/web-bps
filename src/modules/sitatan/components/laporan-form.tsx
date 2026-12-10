"use client";

import * as React from "react";
import { CalendarClock } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface LaporanPayload {
  isSisip: boolean;
  tanggalManual: string;
  isiSurat: string;
  catatan: string;
  useEsign: boolean;
}

interface LaporanFormProps {
  tahunSurat: string;
  onChange: (data: LaporanPayload) => void;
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

export function LaporanForm({ tahunSurat, onChange }: LaporanFormProps) {
  const todayISO = React.useMemo(() => getTodayWIBISO(), []);

  const [isSisip, setIsSisip] = React.useState(false);
  const [tanggalManual, setTanggalManual] = React.useState(todayISO);
  const [isiSurat, setIsiSurat] = React.useState("");
  const [catatan, setCatatan] = React.useState("");
  const [useEsign, setUseEsign] = React.useState(false);

  React.useEffect(() => {
    onChange({
      isSisip,
      tanggalManual,
      isiSurat,
      catatan,
      useEsign,
    });
  }, [isSisip, tanggalManual, isiSurat, catatan, useEsign, onChange]);

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
        <div className="flex h-9 items-center space-x-2">
          <Checkbox
            id="lap-surat-sisip"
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
            htmlFor="lap-surat-sisip"
            className="cursor-pointer text-xs font-medium italic text-foreground"
          >
            Apakah termasuk Surat Sisip?
          </Label>
        </div>

        {isSisip && (
          <div className="grid min-w-0 gap-1.5">
            <Label htmlFor="lap-tanggal-manual" className="text-xs font-medium">
              Tanggal Surat <span className="text-destructive">*</span>
            </Label>
            <Input
              id="lap-tanggal-manual"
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

      <div className="grid min-w-0 gap-1.5">
        <Label htmlFor="lap-isi-surat" className="text-xs font-medium">
          Isi Surat <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="lap-isi-surat"
          rows={3}
          placeholder="Isi Surat..."
          value={isiSurat}
          onChange={(e) => setIsiSurat(e.target.value)}
          className="w-full resize-y focus-visible:ring-primary"
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <div className="flex h-9 items-center space-x-2 pt-4 sm:pt-6">
          <Checkbox
            id="lap-use-esign"
            checked={useEsign}
            onCheckedChange={(checked) => setUseEsign(Boolean(checked))}
            className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
          />
          <Label
            htmlFor="lap-use-esign"
            className="cursor-pointer text-xs font-medium text-foreground"
          >
            Apakah menggunakan eTTD / e-sign?
          </Label>
        </div>

        <div className="grid min-w-0 gap-1.5">
          <Label htmlFor="lap-catatan" className="text-xs font-medium">
            Catatan
          </Label>
          <Textarea
            id="lap-catatan"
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
