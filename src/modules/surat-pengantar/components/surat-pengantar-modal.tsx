"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  FileText,
  ListOrdered,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import klasifikasiData from "@/modules/sitatan/data/klasifikasi-arsip-bps.json";
import type { SuratPengantar, SuratPengantarItem } from "../types";

interface PegawaiOption {
  id: string;
  nama: string;
  nipBaru?: string | null;
  nip?: string | null;
  jabatan?: string | null;
  namaJabatan?: string | null;
  jabatanFungsional?: string | null;
  pangkat?: string | null;
  golongan?: string | null;
}

interface SuratPengantarModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: SuratPengantar | null;
  nextNomorUrut?: number;
  onSubmit: (data: SuratPengantar) => void;
}

interface SubkodeItemRaw {
  kode?: string;
  kode_lengkap?: string;
  uraian?: string;
  nama?: string;
  deskripsi?: string;
  level?: number;
}

interface KlasifikasiItemRaw {
  kode?: string;
  nama?: string;
  deskripsi?: string;
  kategori?: string;
  subkode?: Array<string | SubkodeItemRaw>;
}

interface SubkodeOption {
  kode: string;
  label: string;
}

const KODE_SATKER = "32180";

const SIFAT_SURAT_OPTIONS = [
  { value: "B", label: "B (Biasa)" },
  { value: "T", label: "T (Terbatas)" },
  { value: "R", label: "R (Rahasia)" },
  { value: "SR", label: "SR (Sangat Rahasia)" },
  { value: "S", label: "S (Segera)" },
];

const KLASIFIKASI_LIST: KlasifikasiItemRaw[] = Array.isArray(
  (klasifikasiData as { klasifikasi?: unknown })?.klasifikasi,
)
  ? ((klasifikasiData as { klasifikasi: KlasifikasiItemRaw[] }).klasifikasi ??
    [])
  : [];

function getBulanTahunSistem(): { bulan: string; tahun: string } {
  const now = new Date();
  return {
    bulan: String(now.getMonth() + 1).padStart(2, "0"),
    tahun: String(now.getFullYear()),
  };
}

const STEPS = [
  {
    id: 1,
    title: "Informasi Surat",
    subtitle: "Nomor, tujuan, tempat, dan tanggal surat.",
    icon: FileText,
  },
  {
    id: 2,
    title: "Daftar Naskah",
    subtitle: "Rincian naskah atau barang yang dikirim.",
    icon: ListOrdered,
  },
  {
    id: 3,
    title: "Pengirim & Penerima",
    subtitle: "Penandatangan pengirim dan tujuan penerima.",
    icon: UserCheck,
  },
];

function getPegawaiNip(p: PegawaiOption): string {
  return (p.nipBaru || p.nip || "").trim();
}

function getPegawaiJabatan(p: PegawaiOption): string {
  return (
    p.jabatan ||
    p.namaJabatan ||
    p.jabatanFungsional ||
    "Pegawai BPS Kabupaten Pangandaran"
  ).trim();
}

function extractArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    for (const key of ["data", "items", "pegawai", "rows", "results"]) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
  }
  return [];
}

function createEmptyItem(): SuratPengantarItem {
  return {
    id: crypto.randomUUID(),
    naskah: "",
    banyaknya: "",
    keterangan: "",
  };
}

export function SuratPengantarModal({
  open,
  onOpenChange,
  initialData,
  nextNomorUrut = 1,
  onSubmit,
}: SuratPengantarModalProps) {
  const isEdit = Boolean(initialData);
  const [step, setStep] = useState(1);

  // Step 1
  const [sifatSurat, setSifatSurat] = useState("B");
  const [nomorUrut, setNomorUrut] = useState("");
  const [kodeUtama, setKodeUtama] = useState("");
  const [subkode, setSubkode] = useState("");
  const [nomorSurat, setNomorSurat] = useState("");
  const [tempatSurat, setTempatSurat] = useState("Pangandaran");
  const [tanggalSurat, setTanggalSurat] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [tujuan, setTujuan] = useState("");

  // Step 2 (Dinamis)
  const [items, setItems] = useState<SuratPengantarItem[]>([createEmptyItem()]);

  // Step 3 (Pengirim dari DB, Penerima manual)
  const [pengirimNama, setPengirimNama] = useState("");
  const [pengirimNip, setPengirimNip] = useState("");
  const [pengirimJabatan, setPengirimJabatan] = useState("");

  const [penerimaJabatan, setPenerimaJabatan] = useState("");
  const [penerimaNama, setPenerimaNama] = useState("");
  const [penerimaNip, setPenerimaNip] = useState("");

  // Master pegawai
  const [pegawaiList, setPegawaiList] = useState<PegawaiOption[]>([]);
  const [loadingPegawai, setLoadingPegawai] = useState(false);
  const [searchPegawai, setSearchPegawai] = useState("");
  const [showPegawaiPicker, setShowPegawaiPicker] = useState(true);
  const [stepError, setStepError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    let active = true;
    const fetchPegawai = async () => {
      setLoadingPegawai(true);
      try {
        const res = await fetch("/api/pegawai");
        if (!active) return;
        if (res.ok) {
          const json = await res.json();
          setPegawaiList(extractArray<PegawaiOption>(json));
        }
      } catch (err) {
        console.error("Gagal mengambil data pegawai:", err);
      } finally {
        if (active) setLoadingPegawai(false);
      }
    };

    fetchPegawai();

    setStep(1);
    setStepError(null);
    setSearchPegawai("");

    if (initialData) {
      setNomorSurat(initialData.nomorSurat);
      const match = initialData.nomorSurat.match(
        /^(?:([A-Z]{1,2})-)?([^/]+)\/([^/]+)\/([^/]+)\/(\d{2})\/(\d{4})$/i,
      );
      if (match) {
        setSifatSurat((match[1] || "B").toUpperCase());
        setNomorUrut(match[2]);
        const kodeFull = match[4].toUpperCase();
        setSubkode(kodeFull);
        setKodeUtama(kodeFull.split(".")[0] || "");
      } else {
        setSifatSurat("B");
        setNomorUrut("");
        setKodeUtama("");
        setSubkode("");
      }
      setTempatSurat(initialData.tempatSurat);
      setTanggalSurat(initialData.tanggalSurat);
      setTujuan(initialData.tujuan);
      setItems(
        initialData.items.length > 0 ? initialData.items : [createEmptyItem()],
      );
      setPengirimNama(initialData.pengirimNama);
      setPengirimNip(initialData.pengirimNip);
      setPengirimJabatan(initialData.pengirimJabatan);
      setPenerimaJabatan(initialData.penerimaJabatan);
      setPenerimaNama(initialData.penerimaNama);
      setPenerimaNip(initialData.penerimaNip || "");
      setShowPegawaiPicker(false);
    } else {
      setSifatSurat("B");
      setNomorUrut(String(nextNomorUrut).padStart(3, "0"));
      setKodeUtama("");
      setSubkode("");
      setNomorSurat("");
      setTempatSurat("Pangandaran");
      setTanggalSurat(new Date().toISOString().split("T")[0]);
      setTujuan("");
      setItems([createEmptyItem()]);
      setPengirimNama("");
      setPengirimNip("");
      setPengirimJabatan("");
      setPenerimaJabatan("");
      setPenerimaNama("");
      setPenerimaNip("");
      setShowPegawaiPicker(true);
    }

    return () => {
      active = false;
    };
  }, [open, initialData, nextNomorUrut]);

  const kodeUtamaOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of KLASIFIKASI_LIST) {
      const kode = (item.kode || "").trim();
      if (!kode) continue;
      if (!map.has(kode)) {
        map.set(kode, (item.nama || item.deskripsi || "").trim());
      }
    }
    return Array.from(map.entries()).map(([kode, nama]) => ({ kode, nama }));
  }, []);

  const subkodeOptions = useMemo<SubkodeOption[]>(() => {
    if (!kodeUtama) return [];
    const found = KLASIFIKASI_LIST.find(
      (item) =>
        (item.kode || "").trim().toUpperCase() === kodeUtama.toUpperCase(),
    );
    if (!found) return [];

    const fallbackDesc = (found.nama || found.deskripsi || "").trim();
    const list: SubkodeOption[] = [];

    if (Array.isArray(found.subkode) && found.subkode.length > 0) {
      for (const s of found.subkode) {
        if (typeof s === "string") {
          const k = s.trim();
          if (!k) continue;
          const kodeLengkap = k.includes(".") ? k : `${found.kode}.${k}`;
          list.push({
            kode: kodeLengkap,
            label: fallbackDesc
              ? `${kodeLengkap} — ${fallbackDesc}`
              : kodeLengkap,
          });
        } else if (s && typeof s === "object") {
          const rawKode = String(s.kode || "").trim();
          const kodeLengkap = String(
            s.kode_lengkap ||
              (rawKode
                ? rawKode.includes(".")
                  ? rawKode
                  : `${found.kode}.${rawKode}`
                : ""),
          ).trim();
          const uraian = String(
            s.uraian || s.nama || s.deskripsi || fallbackDesc,
          ).trim();
          if (kodeLengkap) {
            list.push({
              kode: kodeLengkap,
              label: uraian ? `${kodeLengkap} — ${uraian}` : kodeLengkap,
            });
          }
        }
      }
    }

    if (list.length === 0 && found.kode) {
      const k = found.kode.trim();
      list.push({
        kode: k,
        label: fallbackDesc ? `${k} — ${fallbackDesc}` : k,
      });
    }

    return list;
  }, [kodeUtama]);

  useEffect(() => {
    if (!open) return;
    if (!kodeUtama || !subkode) {
      if (!isEdit) setNomorSurat("");
      return;
    }
    const { bulan, tahun } = getBulanTahunSistem();
    const sifat = (sifatSurat || "B").trim().toUpperCase();
    const urut = nomorUrut || String(nextNomorUrut).padStart(3, "0");
    const klasifikasi = subkode.trim();
    const nextNomor = `${sifat}-${urut}/${KODE_SATKER}/${klasifikasi}/${bulan}/${tahun}`;
    setNomorSurat((prev) => (prev === nextNomor ? prev : nextNomor));
  }, [open, sifatSurat, nomorUrut, nextNomorUrut, kodeUtama, subkode, isEdit]);

  const filteredPegawai = useMemo(() => {
    const q = searchPegawai.trim().toLowerCase();
    if (!q) return pegawaiList;
    return pegawaiList.filter(
      (p) =>
        p.nama.toLowerCase().includes(q) ||
        getPegawaiNip(p).toLowerCase().includes(q) ||
        getPegawaiJabatan(p).toLowerCase().includes(q),
    );
  }, [pegawaiList, searchPegawai]);

  const handleTogglePengirim = (p: PegawaiOption) => {
    const nip = getPegawaiNip(p);
    const jabatan = getPegawaiJabatan(p);
    const isSame = pengirimNip === nip && pengirimNama === p.nama;
    if (isSame) {
      setPengirimNama("");
      setPengirimNip("");
      setPengirimJabatan("");
      return;
    }
    setPengirimNama(p.nama);
    setPengirimNip(nip);
    setPengirimJabatan(jabatan);
    setShowPegawaiPicker(false);
    setSearchPegawai("");
  };

  const handleItemChange = (
    id: string,
    field: keyof Omit<SuratPengantarItem, "id">,
    value: string,
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  const handleAddRow = () => {
    setItems((prev) => [...prev, createEmptyItem()]);
  };

  const handleRemoveRow = (id: string) => {
    setItems((prev) =>
      prev.length <= 1 ? prev : prev.filter((i) => i.id !== id),
    );
  };

  const validateStep = (targetStep: number): boolean => {
    setStepError(null);
    if (targetStep >= 1) {
      if (
        !nomorSurat.trim() ||
        !tujuan.trim() ||
        !tempatSurat.trim() ||
        !tanggalSurat.trim()
      ) {
        setStepError(
          "Lengkapi sifat surat, kode klasifikasi, sub kode, tujuan, tempat, dan tanggal surat terlebih dahulu.",
        );
        return false;
      }
    }
    if (targetStep >= 2) {
      const validItems = items.filter(
        (i) => i.naskah.trim() || i.banyaknya.trim() || i.keterangan.trim(),
      );
      if (validItems.length === 0 || validItems.some((i) => !i.naskah.trim())) {
        setStepError("Isi minimal satu baris naskah yang dikirim.");
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(3, s + 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(2)) return;
    if (
      !pengirimNama.trim() ||
      !penerimaNama.trim() ||
      !penerimaJabatan.trim()
    ) {
      setStepError(
        "Pilih pengirim dari daftar pegawai serta lengkapi nama dan jabatan penerima.",
      );
      return;
    }

    const cleanedItems = items
      .filter(
        (i) => i.naskah.trim() || i.banyaknya.trim() || i.keterangan.trim(),
      )
      .map((i) => ({
        id: i.id,
        naskah: i.naskah.trim(),
        banyaknya: i.banyaknya.trim() || "1 berkas",
        keterangan: i.keterangan.trim(),
      }));

    onSubmit({
      id: initialData?.id ?? crypto.randomUUID(),
      nomorSurat: nomorSurat.trim(),
      tempatSurat: tempatSurat.trim(),
      tanggalSurat,
      tujuan: tujuan.trim(),
      pengirimNama: pengirimNama.trim(),
      pengirimNip: pengirimNip.trim(),
      pengirimJabatan: pengirimJabatan.trim(),
      penerimaJabatan: penerimaJabatan.trim(),
      penerimaNama: penerimaNama.trim(),
      penerimaNip: penerimaNip.trim() || undefined,
      items: cleanedItems,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto rounded-2xl border-slate-200 bg-white p-0 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
        <DialogHeader className="border-b border-slate-100 px-6 py-5 dark:border-slate-800">
          <div className="flex items-start gap-3.5 pr-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              {isEdit ? (
                <FileText className="h-5 w-5" />
              ) : (
                <FilePlus2 className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {isEdit ? "Edit Surat Pengantar" : "Buat Surat Pengantar"}
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-slate-500 dark:text-slate-400">
                Lengkapi informasi surat, daftar lampiran naskah, serta pengirim
                dan penerima.
              </DialogDescription>
            </div>
          </div>

          {/* Stepper */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const active = step === s.id;
              const done = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                    active
                      ? "border-blue-200 bg-blue-50/70 text-blue-900 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200"
                      : done
                        ? "border-emerald-200 bg-emerald-50/50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "border-slate-200/80 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:bg-slate-800/80"
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      active
                        ? "bg-blue-600 text-white"
                        : done
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {done ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">{s.title}</p>
                    <p className="hidden truncate text-[11px] text-slate-500 dark:text-slate-400 sm:block">
                      {s.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
          {stepError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900/80 dark:bg-rose-950/50 dark:text-rose-300">
              {stepError}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-3.5 rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Informasi Surat
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pilih sifat surat, kode klasifikasi, dan sub kode. Nomor
                    urut, satuan kerja, bulan, dan tahun dibuat otomatis.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="sifatSurat">Sifat Surat *</Label>
                    <select
                      id="sifatSurat"
                      value={sifatSurat}
                      onChange={(e) => setSifatSurat(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {SIFAT_SURAT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="kodeUtama">Kode Klasifikasi Arsip *</Label>
                    <select
                      id="kodeUtama"
                      value={kodeUtama}
                      onChange={(e) => {
                        const next = e.target.value;
                        setKodeUtama(next);
                        setSubkode("");
                      }}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      <option value="">Pilih kode utama...</option>
                      {kodeUtamaOptions.map((opt) => (
                        <option key={opt.kode} value={opt.kode}>
                          {opt.kode} {opt.nama ? `— ${opt.nama}` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="subkode">Sub Kode Klasifikasi *</Label>
                    <select
                      id="subkode"
                      value={subkode}
                      onChange={(e) => setSubkode(e.target.value)}
                      disabled={!kodeUtama}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-900/40 dark:disabled:text-slate-600"
                    >
                      <option value="">
                        {kodeUtama
                          ? "Pilih sub kode..."
                          : "Pilih kode utama dulu"}
                      </option>
                      {subkodeOptions.map((opt) => (
                        <option key={opt.kode} value={opt.kode}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="nomorSurat">
                    Nomor Surat Lengkap (Otomatis)
                  </Label>
                  <Input
                    id="nomorSurat"
                    value={nomorSurat}
                    readOnly
                    placeholder="Pilih kode klasifikasi dan sub kode terlebih dahulu"
                    className="h-10 rounded-xl bg-slate-50 font-mono text-sm dark:border-slate-700 dark:bg-slate-900/60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="tempatSurat">Tempat Surat *</Label>
                  <Input
                    id="tempatSurat"
                    value={tempatSurat}
                    onChange={(e) => setTempatSurat(e.target.value)}
                    placeholder="Pangandaran"
                    className="h-10 rounded-xl dark:border-slate-700 dark:bg-slate-900/70"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tanggalSurat">Tanggal Surat *</Label>
                  <Input
                    id="tanggalSurat"
                    type="date"
                    value={tanggalSurat}
                    onChange={(e) => setTanggalSurat(e.target.value)}
                    className="h-10 rounded-xl dark:border-slate-700 dark:bg-slate-900/70"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tujuan">Tujuan Surat *</Label>
                <Input
                  id="tujuan"
                  value={tujuan}
                  onChange={(e) => setTujuan(e.target.value)}
                  placeholder="Contoh: Kepala Dinas Komunikasi dan Informatika Kabupaten Pangandaran"
                  className="h-10 rounded-xl dark:border-slate-700 dark:bg-slate-900/70"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Daftar Naskah / Lampiran
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tambahkan satu atau lebih baris dokumen yang dikirim.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddRow}
                  className="rounded-xl dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                >
                  <Plus className="mr-1 h-4 w-4" />
                  Tambah Baris
                </Button>
              </div>

              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-900/50 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5">
                      <Label className="text-xs text-slate-500 dark:text-slate-400">
                        Naskah #{idx + 1} *
                      </Label>
                      <Input
                        value={item.naskah}
                        onChange={(e) =>
                          handleItemChange(item.id, "naskah", e.target.value)
                        }
                        placeholder="Nama dokumen / berkas"
                        className="mt-1 h-9 rounded-lg bg-white dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <Label className="text-xs text-slate-500 dark:text-slate-400">
                        Banyaknya
                      </Label>
                      <Input
                        value={item.banyaknya}
                        onChange={(e) =>
                          handleItemChange(item.id, "banyaknya", e.target.value)
                        }
                        placeholder="1 berkas"
                        className="mt-1 h-9 rounded-lg bg-white dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                    <div className="flex items-end gap-2 sm:col-span-4">
                      <div className="flex-1">
                        <Label className="text-xs text-slate-500 dark:text-slate-400">
                          Keterangan
                        </Label>
                        <Input
                          value={item.keterangan}
                          onChange={(e) =>
                            handleItemChange(
                              item.id,
                              "keterangan",
                              e.target.value,
                            )
                          }
                          placeholder="Opsional"
                          className="mt-1 h-9 rounded-lg bg-white dark:border-slate-700 dark:bg-slate-950"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={items.length <= 1}
                        onClick={() => handleRemoveRow(item.id)}
                        className="h-9 w-9 shrink-0 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:bg-slate-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="space-y-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      Pengirim (Pegawai BPS)
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPegawaiPicker((v) => !v)}
                    className="h-7 text-xs text-blue-600 dark:text-blue-400"
                  >
                    {showPegawaiPicker ? "Sembunyikan Daftar" : "Pilih Pegawai"}
                  </Button>
                </div>

                {pengirimNama && (
                  <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/60 px-3.5 py-2.5 text-sm dark:border-blue-800 dark:bg-blue-950/50">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {pengirimNama}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        NIP: {pengirimNip || "-"} • {pengirimJabatan}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPengirimNama("");
                        setPengirimNip("");
                        setPengirimJabatan("");
                      }}
                      className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {showPegawaiPicker && (
                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <Input
                        value={searchPegawai}
                        onChange={(e) => setSearchPegawai(e.target.value)}
                        placeholder="Cari nama, NIP, atau jabatan pegawai..."
                        className="h-9 rounded-xl pl-9 dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                    <div className="max-h-44 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200/80 dark:divide-slate-800 dark:border-slate-800">
                      {loadingPegawai ? (
                        <p className="p-3 text-center text-xs text-slate-500 dark:text-slate-400">
                          Memuat daftar pegawai...
                        </p>
                      ) : filteredPegawai.length === 0 ? (
                        <p className="p-3 text-center text-xs text-slate-500 dark:text-slate-400">
                          Tidak ada pegawai yang cocok.
                        </p>
                      ) : (
                        filteredPegawai.map((p) => {
                          const nip = getPegawaiNip(p);
                          const selected =
                            pengirimNama === p.nama && pengirimNip === nip;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => handleTogglePengirim(p)}
                              className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition ${
                                selected
                                  ? "bg-blue-50 text-blue-900 dark:bg-blue-950/60 dark:text-blue-200"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800/70"
                              }`}
                            >
                              <div>
                                <p className="font-medium">{p.nama}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {nip || "-"} • {getPegawaiJabatan(p)}
                                </p>
                              </div>
                              {selected && (
                                <Check className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Penerima (Input Manual)
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="penerimaJabatan">Jabatan Penerima *</Label>
                    <Input
                      id="penerimaJabatan"
                      value={penerimaJabatan}
                      onChange={(e) => setPenerimaJabatan(e.target.value)}
                      placeholder="Kepala Dinas ..."
                      className="h-10 rounded-xl dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="penerimaNama">Nama Penerima *</Label>
                    <Input
                      id="penerimaNama"
                      value={penerimaNama}
                      onChange={(e) => setPenerimaNama(e.target.value)}
                      placeholder="Nama lengkap penerima"
                      className="h-10 rounded-xl dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="penerimaNip">NIP Penerima (Opsional)</Label>
                    <Input
                      id="penerimaNip"
                      value={penerimaNip}
                      onChange={(e) => setPenerimaNip(e.target.value)}
                      placeholder="Kosongkan jika bukan PNS/PPPK"
                      className="h-10 rounded-xl dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer navigasi */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                step === 1 ? onOpenChange(false) : setStep((s) => s - 1)
              }
              className="rounded-xl dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              {step === 1 ? "Batal" : "Sebelumnya"}
            </Button>

            {step < 3 ? (
              <Button
                type="button"
                onClick={handleNext}
                className="rounded-xl bg-blue-600 text-white hover:bg-blue-700"
              >
                Lanjut
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                className="rounded-xl bg-blue-600 text-white hover:bg-blue-700"
              >
                {isEdit ? "Simpan Perubahan" : "Simpan Surat"}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
