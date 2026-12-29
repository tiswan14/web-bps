"use client";

import { NomorUrut } from "./nomor-urut";
import * as React from "react";
import { toast } from "sonner";
import {
  Archive,
  CalendarDays,
  Check,
  ChevronsUpDown,
  Clock,
  FileText,
  Hash,
  ListChecks,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Paperclip,
  PenLine,
  Save,
  Send,
  ShieldAlert,
  StickyNote,
  User,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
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
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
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
import klasifikasiData from "@/modules/sitatan/data/klasifikasi-arsip-bps.json";

import { SifatBadge } from "./surat-undangan-badges";

type SubkodeItem = {
  kode: string;
  kode_lengkap: string;
  uraian: string;
  level: number;
};

type KodeUtamaItem = {
  kode: string;
  nama: string;
  deskripsi: string;
  kategori: string;
  subkode: SubkodeItem[];
};

export type SuratUndanganFormValues = {
  isSisip: boolean;
  tanggalManual: string;
  kodeUtama: string;
  subkode: string;
  kodeKlasifikasi: string;
  sifat: string;
  kepada: string;
  namaAcara: string;
  tujuan: string;
  catatan: string;
  useEsign: boolean;
  tanggalAcara: string;
  waktu: string;
  tempat: string;
  jumlahLampiran: string;
  acara: string;
};

type Props = {
  mode: "tambah" | "edit";
  jenis: "INTERNAL" | "EKSTERNAL";
  tahunSurat: string;
  nomorSurat?: string;
  initial?: Partial<SuratUndanganFormValues>;
  menyimpan: boolean;
  onSubmit: (values: SuratUndanganFormValues) => void | Promise<void>;
  onBatal: () => void;
};

const SIFAT_OPTIONS = [
  { value: "B", label: "Biasa (B)" },
  { value: "T", label: "Terbatas (T)" },
  { value: "R", label: "Rahasia (R)" },
];

function todayWIB() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(
    new Date()
  );
}

function buatKosong(todayISO: string): SuratUndanganFormValues {
  return {
    isSisip: false,
    tanggalManual: todayISO,
    kodeUtama: "",
    subkode: "",
    kodeKlasifikasi: "",
    sifat: "",
    kepada: "",
    namaAcara: "",
    tujuan: "",
    catatan: "",
    useEsign: false,
    tanggalAcara: "",
    waktu: "",
    tempat: "",
    jumlahLampiran: "",
    acara: "",
  };
}

function Section({
  Icon,
  title,
  desc,
  children,
}: {
  Icon: LucideIcon;
  title: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border bg-card shadow-xs">
      <div className="flex items-center gap-3 border-b bg-muted/40 px-4 py-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-none">{title}</h3>
          {desc && (
            <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
          )}
        </div>
      </div>
      <div className="grid gap-4 p-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  Icon,
  wajib,
  lebar,
  children,
}: {
  id?: string;
  label: string;
  Icon: LucideIcon;
  wajib?: boolean;
  lebar?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("grid min-w-0 content-start gap-1.5", lebar && "sm:col-span-2")}>
      <Label htmlFor={id} className="flex items-center gap-1.5 text-xs font-medium">
        <Icon className="size-3.5 text-muted-foreground" />
        {label}
        {wajib && <span className="text-destructive">*</span>}
      </Label>
      {children}
    </div>
  );
}

export function SuratUndanganForm({
  mode,
  jenis,
  tahunSurat,
  nomorSurat,
  initial,
  menyimpan,
  onSubmit,
  onBatal,
}: Props) {
  const uid = React.useId();
  const id = (nama: string) => `${uid}-${nama}`;
  const todayISO = React.useMemo(() => todayWIB(), []);
  const edit = mode === "edit";

  const [v, setV] = React.useState<SuratUndanganFormValues>(() => ({
    ...buatKosong(todayISO),
    ...initial,
  }));
  const [subkodeOpen, setSubkodeOpen] = React.useState(false);

  const set = <K extends keyof SuratUndanganFormValues>(
    k: K,
    val: SuratUndanganFormValues[K]
  ) => setV((p) => ({ ...p, [k]: val }));

  const daftarKlasifikasi = klasifikasiData.klasifikasi as KodeUtamaItem[];
  const kodeObj = React.useMemo(
    () => daftarKlasifikasi.find((item) => item.kode === v.kodeUtama),
    [daftarKlasifikasi, v.kodeUtama]
  );
  const subkodeObj = React.useMemo(
    () => kodeObj?.subkode.find((sub) => sub.kode === v.subkode),
    [kodeObj, v.subkode]
  );
  const sifatObj = SIFAT_OPTIONS.find((o) => o.value === v.sifat);

  const validasi = (): string | null => {
    if (!edit) {
      if (v.isSisip && !v.tanggalManual) return "Tanggal surat wajib diisi.";
      if (!v.kodeUtama) return "Silakan pilih Kode Arsip.";
      if (!subkodeObj) return "Silakan pilih Subkode / Klasifikasi.";
      if (!v.sifat) return "Silakan pilih Sifat surat.";
    }
    if (!v.kepada.trim()) return "Kepada wajib diisi.";
    if (!v.namaAcara.trim()) return "Perihal wajib diisi.";
    if (!v.tujuan.trim()) return "Isi surat wajib diisi.";
    if (!v.tanggalAcara) return "Tanggal acara wajib diisi.";
    if (!v.waktu) return "Waktu wajib diisi.";
    if (!v.tempat.trim()) return "Tempat wajib diisi.";
    if (!v.acara.trim()) return "Acara wajib diisi.";
    return null;
  };

  const kirim = async () => {
    if (menyimpan) return;
    const salah = validasi();
    if (salah) {
      toast.error(salah);
      return;
    }
    await onSubmit({
      ...v,
      kodeKlasifikasi: subkodeObj
        ? subkodeObj.kode_lengkap || subkodeObj.kode
        : "",
    });
  };

  const iconInput = "h-10 w-full bg-background focus-visible:ring-primary";

  return (
    <>
      <div className="flex shrink-0 gap-3 border-b bg-primary/5 p-5 pr-12">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Mail className="size-5" />
        </div>
        <div className="min-w-0 space-y-1">
          <DialogTitle className="text-base font-semibold">
            {edit
              ? "Edit Surat Undangan"
              : `Tambah Undangan ${jenis === "INTERNAL" ? "Internal" : "Eksternal"}`}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {edit
              ? "Hanya surat berstatus draft yang dapat diedit."
              : "Isian bertanda * wajib diisi."}
          </DialogDescription>
        </div>
      </div>

      <div className="grid max-h-[calc(90dvh-9.5rem)] content-start gap-4 overflow-y-auto bg-muted/20 p-5">
        {edit ? (
          <div className="flex items-center gap-3 rounded-xl border border-dashed bg-card p-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Lock className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">
                Nomor surat (tidak dapat diubah)
              </p>
              <p className="break-all font-mono text-sm font-semibold">
                {nomorSurat}
              </p>
            </div>
            {initial?.sifat && <SifatBadge sifat={initial.sifat} />}
          </div>
        ) : (
          <Section
            Icon={Hash}
            title="Nomor & Klasifikasi"
            desc="Menentukan nomor surat secara otomatis."
          >
            <div className="flex items-center gap-2 sm:col-span-2">
              <Checkbox
                id={id("sisip")}
                checked={v.isSisip}
                onCheckedChange={(checked) => {
                  const val = Boolean(checked);
                  set("isSisip", val);
                  if (val && !v.tanggalManual) set("tanggalManual", todayISO);
                }}
                className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
              />
              <Label
                htmlFor={id("sisip")}
                className="cursor-pointer text-xs font-medium"
              >
                Termasuk surat sisip (tanggal surat diisi manual)
              </Label>
            </div>

            {v.isSisip && (
              <Field id={id("tgl-surat")} label="Tanggal Surat" Icon={CalendarDays} wajib lebar>
                <Input
                  id={id("tgl-surat")}
                  type="date"
                  min={`${tahunSurat}-01-01`}
                  max={todayISO}
                  value={v.tanggalManual}
                  onChange={(e) => set("tanggalManual", e.target.value)}
                  className={iconInput}
                />
              </Field>
            )}

            <Field label="Kode Arsip" Icon={Archive} wajib>
              <Select
                value={v.kodeUtama}
                onValueChange={(val: string | null) => {
                  if (!val) return;
                  setV((p) => ({ ...p, kodeUtama: val, subkode: "" }));
                }}
              >
                <SelectTrigger className="h-10 w-full overflow-hidden focus:ring-primary">
                  <SelectValue placeholder="Pilih kode arsip">
                    {kodeObj ? (
                      <span className="block min-w-0 flex-1 truncate text-left">
                        [{kodeObj.kode}] {kodeObj.nama}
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
            </Field>

            <Field label="Subkode / Klasifikasi" Icon={ListChecks} wajib>
              <Popover open={subkodeOpen} onOpenChange={setSubkodeOpen}>
                <PopoverTrigger
                  role="combobox"
                  aria-expanded={subkodeOpen}
                  disabled={!kodeObj}
                  className="inline-flex h-10 w-full min-w-0 cursor-pointer items-center justify-between overflow-hidden rounded-md border border-input bg-background px-3 py-2 text-left text-sm font-normal shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {subkodeObj ? (
                    <span className="block min-w-0 flex-1 truncate">
                      <span className="font-mono font-semibold text-primary">
                        [{subkodeObj.kode}]
                      </span>{" "}
                      {subkodeObj.uraian}
                    </span>
                  ) : (
                    <span className="truncate text-muted-foreground">
                      {kodeObj ? "Pilih subkode" : "Pilih kode arsip dulu"}
                    </span>
                  )}
                  <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
                </PopoverTrigger>
                <PopoverContent align="end" className="w-[340px] p-0 sm:w-[420px]">
                  <Command>
                    <CommandInput placeholder="Cari subkode atau uraian..." />
                    <CommandList className="max-h-72">
                      <CommandEmpty>Subkode tidak ditemukan.</CommandEmpty>
                      <CommandGroup heading={`${kodeObj?.kode} — ${kodeObj?.nama}`}>
                        {kodeObj?.subkode.map((sub) => {
                          const dipilih = v.subkode === sub.kode;
                          return (
                            <CommandItem
                              key={sub.kode}
                              value={`${sub.kode} ${sub.kode_lengkap} ${sub.uraian}`}
                              onSelect={() => {
                                set("subkode", sub.kode);
                                setSubkodeOpen(false);
                              }}
                              className={cn(
                                "flex cursor-pointer items-start gap-2 py-2 text-xs leading-relaxed aria-selected:bg-primary/10 aria-selected:text-primary",
                                sub.level === 1 && "pl-3 font-semibold",
                                sub.level === 2 && "pl-7",
                                sub.level === 3 && "pl-11 text-muted-foreground",
                                dipilih && "bg-primary/15 font-medium text-primary"
                              )}
                            >
                              <Check
                                className={cn(
                                  "mt-0.5 size-3.5 shrink-0",
                                  dipilih ? "opacity-100" : "opacity-0"
                                )}
                              />
                              <span className="font-mono font-semibold">
                                {sub.kode}
                              </span>
                              <span className="min-w-0 flex-1">{sub.uraian}</span>
                            </CommandItem>
                          );
                        })}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </Field>

            <Field label="Sifat Surat" Icon={ShieldAlert} wajib lebar>
              <Select
                value={v.sifat}
                onValueChange={(val: string | null) => val && set("sifat", val)}
              >
                <SelectTrigger className="h-10 w-full focus:ring-primary">
                  <SelectValue placeholder="Pilih sifat surat">
                    {sifatObj ? (
                      sifatObj.label
                    ) : (
                      <span className="text-muted-foreground">
                        Pilih sifat surat
                      </span>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {SIFAT_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <div className="min-w-0 self-end rounded-md border border-dashed border-primary/50 bg-primary/5 px-3 py-1.5">
              <p className="text-[11px] text-muted-foreground">Preview nomor surat (urutan gabungan Internal & Eksternal)</p>
              <p className="break-all font-mono text-xs font-semibold">
                {jenis === "EKSTERNAL" ? `${v.sifat || "[sifat]"}-` : ""}
                <NomorUrut sisip={v.isSisip} tanggal={v.tanggalManual} />/32180/{subkodeObj?.kode_lengkap || subkodeObj?.kode || "[klasifikasi]"}/{tahunSurat}
              </p>
            </div>
          </Section>
        )}

        <Section Icon={Send} title="Tujuan Surat" desc="Penerima dan maksud undangan.">
          <Field id={id("kepada")} label="Kepada" Icon={User} wajib>
            <Input
              id={id("kepada")}
              placeholder="Nama penerima undangan"
              value={v.kepada}
              onChange={(e) => set("kepada", e.target.value)}
              className={iconInput}
            />
          </Field>
          <Field id={id("perihal")} label="Perihal" Icon={FileText} wajib>
            <Input
              id={id("perihal")}
              placeholder="Contoh: Rapat Koordinasi"
              value={v.namaAcara}
              onChange={(e) => set("namaAcara", e.target.value)}
              className={iconInput}
            />
          </Field>
          <Field id={id("tujuan")} label="Isi Surat" Icon={FileText} wajib lebar>
            <Textarea
              id={id("tujuan")}
              rows={3}
              placeholder="Dalam rangka ..."
              value={v.tujuan}
              onChange={(e) => set("tujuan", e.target.value)}
              className="w-full resize-y focus-visible:ring-primary"
            />
          </Field>
        </Section>

        <Section Icon={CalendarDays} title="Detail Acara" desc="Waktu, tempat, dan agenda.">
          <Field id={id("tgl-acara")} label="Tanggal Acara" Icon={CalendarDays} wajib>
            <Input
              id={id("tgl-acara")}
              type="date"
              value={v.tanggalAcara}
              onChange={(e) => set("tanggalAcara", e.target.value)}
              className={iconInput}
            />
          </Field>
          <Field id={id("waktu")} label="Waktu (WIB)" Icon={Clock} wajib>
            <Input
              id={id("waktu")}
              type="time"
              value={v.waktu}
              onChange={(e) => set("waktu", e.target.value)}
              className={iconInput}
            />
          </Field>
          <Field id={id("tempat")} label="Tempat" Icon={MapPin} wajib>
            <Input
              id={id("tempat")}
              placeholder="Ruang rapat / tautan Zoom"
              value={v.tempat}
              onChange={(e) => set("tempat", e.target.value)}
              className={iconInput}
            />
          </Field>
          <Field id={id("lampiran")} label="Jumlah Lampiran" Icon={Paperclip}>
            <Input
              id={id("lampiran")}
              placeholder="Kosongkan jika tidak ada"
              value={v.jumlahLampiran}
              onChange={(e) => set("jumlahLampiran", e.target.value)}
              className={iconInput}
            />
          </Field>
          <Field id={id("acara")} label="Acara" Icon={ListChecks} wajib lebar>
            <Textarea
              id={id("acara")}
              rows={2}
              placeholder="Agenda rapat / kegiatan"
              value={v.acara}
              onChange={(e) => set("acara", e.target.value)}
              className="w-full resize-y focus-visible:ring-primary"
            />
          </Field>
        </Section>

        <Section Icon={StickyNote} title="Catatan" desc="Opsional.">
          <Field id={id("catatan")} label="Catatan" Icon={StickyNote} lebar>
            <Textarea
              id={id("catatan")}
              rows={2}
              placeholder="Catatan internal (tidak tercetak di surat)"
              value={v.catatan}
              onChange={(e) => set("catatan", e.target.value)}
              className="w-full resize-y focus-visible:ring-primary"
            />
          </Field>
          {!edit && (
            <label
              htmlFor={id("esign")}
              className="flex cursor-pointer items-center gap-3 rounded-lg border bg-background px-3 py-2.5 text-sm sm:col-span-2"
            >
              <Checkbox
                id={id("esign")}
                checked={v.useEsign}
                onCheckedChange={(checked) => set("useEsign", Boolean(checked))}
                className="border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
              />
              <PenLine className="size-4 text-muted-foreground" />
              <span className="font-medium">Gunakan tanda tangan elektronik (e-sign)</span>
            </label>
          )}
        </Section>
      </div>

      <div className="flex shrink-0 justify-end gap-2 border-t bg-background px-5 py-3">
        <Button
          variant="outline"
          className="h-10 min-w-24 cursor-pointer"
          disabled={menyimpan}
          onClick={onBatal}
        >
          Batal
        </Button>
        <Button
          className="h-10 min-w-40 cursor-pointer"
          disabled={menyimpan}
          onClick={kirim}
        >
          {menyimpan ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {menyimpan
            ? "Menyimpan..."
            : edit
              ? "Simpan Perubahan"
              : "Simpan Surat"}
        </Button>
      </div>
    </>
  );
}
