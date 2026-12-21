"use client";

import * as React from "react";
import { FileText, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  JENIS_SURAT_OPTIONS,
  type SuratKeluarItem,
} from "../data/mock-surat-keluar";
import {
  downloadSuratDocx,
  type SuratTemplateData,
} from "../utils/generate-surat-docx";
import {
  NotaDinasForm,
  type NotaDinasPayload,
} from "./nota-dinas-form";
import {
  SuratDinasForm,
  type SuratDinasPayload,
} from "./surat-dinas-form";
import {
  SuratKeputusanForm,
  type SuratKeputusanPayload,
} from "./surat-keputusan-form";
import {
  SuratPerintahTugasForm,
  type SuratPerintahTugasPayload,
} from "./surat-perintah-tugas-form";
import {
  SuratUndanganEksternForm,
  type SuratUndanganEksternPayload,
} from "./surat-undangan-ekstern-form";
import {
  SuratKeteranganForm,
  type SuratKeteranganPayload,
} from "./surat-keterangan-form";
import {
  SuratPengantarForm,
  type SuratPengantarPayload,
} from "./surat-pengantar-form";
import {
  LaporanForm,
  type LaporanPayload,
} from "./laporan-form";
import {
  FormulirPermintaanForm,
  type FormulirPermintaanPayload,
} from "./formulir-permintaan-form";
import {
  SerahTerimaBmnForm,
  type SerahTerimaBmnPayload,
} from "./serah-terima-bmn-form";
import {
  SuratUndanganInternForm,
  type SuratUndanganInternPayload,
} from "./surat-undangan-intern-form";

interface TambahSuratModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTahun?: string;
  nextSequence?: number;
  existingItems?: SuratKeluarItem[];
  onAddItem: (item: SuratKeluarItem) => void;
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

export function TambahSuratModal({
  isOpen,
  onClose,
  defaultTahun,
  nextSequence = 1,
  existingItems = [],
  onAddItem,
}: TambahSuratModalProps) {
  const jenisOptions = React.useMemo(
    () => JENIS_SURAT_OPTIONS.filter((j) => j !== "Semua jenis surat"),
    []
  );

  const [jenisSurat, setJenisSurat] = React.useState(
    jenisOptions[0] ?? "Surat Dinas"
  );

  // State payload per jenis surat
  const [skPayload, setSkPayload] =
    React.useState<SuratKeputusanPayload | null>(null);
  const [sptPayload, setSptPayload] =
    React.useState<SuratPerintahTugasPayload | null>(null);
  const [ndPayload, setNdPayload] = React.useState<NotaDinasPayload | null>(
    null
  );
  const [uiPayload, setUiPayload] =
    React.useState<SuratUndanganInternPayload | null>(null);
  const [uePayload, setUePayload] =
    React.useState<SuratUndanganEksternPayload | null>(null);
  const [sketPayload, setSketPayload] =
    React.useState<SuratKeteranganPayload | null>(null);
  const [spPayload, setSpPayload] =
    React.useState<SuratPengantarPayload | null>(null);
  const [lapPayload, setLapPayload] =
    React.useState<LaporanPayload | null>(null);
  const [fpPayload, setFpPayload] =
    React.useState<FormulirPermintaanPayload | null>(null);
  const [stPayload, setStPayload] =
    React.useState<SerahTerimaBmnPayload | null>(null);
  const [sdPayload, setSdPayload] = React.useState<SuratDinasPayload | null>(
    null
  );

  const isSuratKeputusan = jenisSurat === "Surat Keputusan";
  const isSuratPerintahTugas = jenisSurat === "Surat Perintah/Surat Tugas";
  const isNotaDinas = jenisSurat === "Nota Dinas/Memorandum";
  const isSuratUndanganIntern = jenisSurat === "Surat Undangan Intern";
  const isSuratUndanganEkstern = jenisSurat === "Surat Undangan Ekstern";
  const isSuratKeterangan = jenisSurat === "Surat Keterangan";
  const isSuratPengantar = jenisSurat === "Surat Pengantar";
  const isLaporan = jenisSurat === "Laporan";
  const isFormulirPermintaan = jenisSurat === "Formulir Permintaan";
  const isSerahTerimaBmn = jenisSurat === "Serah Terima BMN / Persediaan";
  const tahunAktif = defaultTahun || String(new Date().getFullYear());

  const daftarSkSebelumnya = React.useMemo(
    () =>
      existingItems
        .filter((i) => i.jenisSurat === "Surat Keputusan")
        .map((i) => ({ nomor: i.nomor, perihal: i.naskahDinas })),
    [existingItems]
  );

  const handleSimpan = () => {
    const todayISO = getTodayISO();

    // 1. Surat Keputusan
    if (isSuratKeputusan) {
      if (!skPayload) return;

      if (
        skPayload.jenisSk === "perubahan_sk" &&
        !skPayload.skSebelumnya.trim()
      ) {
        toast.error("Pilih atau isi nomor SK sebelumnya yang diubah.");
        return;
      }

      const kegiatanKosong = skPayload.kegiatanList.some(
        (k) =>
          !k.namaKegiatan.trim() ||
          !k.bebanAnggaran.trim() ||
          !k.harga.trim() ||
          !k.satuan.trim()
      );
      if (kegiatanKosong) {
        toast.error("Lengkapi seluruh field Kegiatan dan Pembebanan.");
        return;
      }

      if (!skPayload.tentang.trim()) {
        toast.error("Field Tentang wajib diisi.");
        return;
      }

      if (skPayload.menimbangList.some((m) => !m.isi.trim())) {
        toast.error("Seluruh poin Menimbang wajib diisi.");
        return;
      }

      if (!skPayload.memutuskanKesatu.trim()) {
        toast.error("Memutuskan Kesatu wajib diisi.");
        return;
      }

      if (!skPayload.tanggalMulai || !skPayload.tanggalSelesai) {
        toast.error("Tanggal Mulai dan Tanggal Selesai kegiatan wajib diisi.");
        return;
      }

      if (skPayload.tanggalMulai < skPayload.tanggalSk) {
        toast.error(
          "Tanggal mulai kegiatan harus sama atau setelah tanggal penetapan SK."
        );
        return;
      }

      if (
        skPayload.organikTerpilih.length === 0 &&
        skPayload.mitraTerpilih.length === 0
      ) {
        toast.error("Pilih minimal salah satu Organik atau Mitra Statistik.");
        return;
      }

      if (!skPayload.pembuatDaftar) {
        toast.error("Pembuat Daftar wajib dipilih.");
        return;
      }

      const baseDate = new Date(`${skPayload.tanggalSk}T00:00:00`);
      const tahunSk = String(baseDate.getFullYear());
      const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSk}`;

      const urut = String(nextSequence).padStart(3, "0");
      const sisipSuffix = skPayload.isSisip ? ".1" : "";
      const nomorResmi = `${urut}${sisipSuffix}/32180/KP.300/${tahunSk}`;

      const totalPelaksana =
        skPayload.organikTerpilih.length + skPayload.mitraTerpilih.length;

      const fmt = (iso: string) => {
        const d = new Date(`${iso}T00:00:00`);
        return Number.isNaN(d.getTime())
          ? iso
          : `${d.getDate()} ${BULAN_ID[d.getMonth()]} ${d.getFullYear()}`;
      };
      const tentangUpper = skPayload.tentang.trim().toUpperCase();
      const kepadaDisplay = `${totalPelaksana} Pelaksana Kegiatan`;
      const skDocxData: SuratTemplateData = {
        jenisSurat: "Surat Keputusan",
        nomor: nomorResmi,
        perihal: tentangUpper,
        tanggal: tanggalDisplay,
        kepada: kepadaDisplay,
        tanggal_mulai: fmt(skPayload.tanggalMulai),
        tanggal_selesai: fmt(skPayload.tanggalSelesai),
        rincian_honor: skPayload.kegiatanList.map((k) => ({
          uraian: k.namaKegiatan.trim(),
          besaran:
            k.harga.trim() !== "" && !Number.isNaN(Number(k.harga))
              ? Number(k.harga)
              : k.harga.trim(),
          satuan: k.satuan.trim(),
        })),
        petugas: [
          ...skPayload.organikTerpilih.map((nama) => {
            const detail = skPayload.organikDetail?.find((p) => p.nama === nama);
            return {
              nama,
              jabatan: detail?.jabatan || "Pegawai Organik",
              status: "Organik",
            };
          }),
          ...skPayload.mitraTerpilih.map((nama) => {
            const detail = skPayload.mitraDetail?.find((m) => m.nama === nama);
            return {
              nama,
              jabatan: detail?.pekerjaan || "Mitra Statistik",
              status: "Mitra",
            };
          }),
        ].map((p, i) => ({ no: `${i + 1}.`, ...p })),
      };

      onAddItem({
        id: Date.now(),
        tahun: tahunSk,
        jenisSurat: "Surat Keputusan",
        naskahDinas: tentangUpper,
        nomor: nomorResmi,
        tanggal: tanggalDisplay,
        tanggalSort: skPayload.tanggalSk,
        kepada: kepadaDisplay,
        penginput: "admin3218",
        status: "aktif" as SuratKeluarItem["status"],
        templateData: skDocxData,
      });

      void downloadSuratDocx(skDocxData).catch((err) => {
        console.error(err);
        toast.error("Gagal mengunduh file Surat Keputusan (.docx).");
      });

      toast.success(`Surat Keputusan berhasil disimpan (${nomorResmi}).`);
      onClose();
      return;
    }

    // 2. Surat Perintah / Surat Tugas
    if (isSuratPerintahTugas) {
      if (!sptPayload) return;

      if (sptPayload.isSisip && !sptPayload.tanggalManual) {
        toast.error("Tanggal Surat wajib diisi untuk Surat Sisip.");
        return;
      }
      if (sptPayload.isSisip && sptPayload.tanggalManual > todayISO) {
        toast.error("Tanggal Surat Sisip tidak boleh melewati hari ini.");
        return;
      }
      if (!sptPayload.isiSurat.trim()) {
        toast.error("Isi Surat wajib diisi.");
        return;
      }
      if (
        sptPayload.organikTerpilih.length === 0 &&
        sptPayload.mitraTerpilih.length === 0
      ) {
        toast.error("Pilih minimal salah satu Organik atau Mitra.");
        return;
      }
      if (!sptPayload.sifat) {
        toast.error("Silakan pilih Sifat surat.");
        return;
      }
      if (!sptPayload.perihal.trim()) {
        toast.error("Perihal wajib diisi.");
        return;
      }
      if (!sptPayload.tanggalMulai || !sptPayload.tanggalSelesai) {
        toast.error("Tanggal Mulai dan Tanggal Selesai wajib diisi.");
        return;
      }
      if (sptPayload.tanggalSelesai < sptPayload.tanggalMulai) {
        toast.error("Tanggal Selesai tidak boleh sebelum Tanggal Mulai.");
        return;
      }
      if (!sptPayload.tempatTujuan.trim()) {
        toast.error("Tempat Tujuan wajib diisi.");
        return;
      }

      const tanggalSort = sptPayload.isSisip
        ? sptPayload.tanggalManual
        : todayISO;
      const baseDate = new Date(`${tanggalSort}T00:00:00`);
      const tahunSpt = String(baseDate.getFullYear());
      const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSpt}`;

      const urut = String(nextSequence).padStart(3, "0");
      const sisipSuffix = sptPayload.isSisip ? ".1" : "";
      const nomorResmi = `${sptPayload.sifat}-${urut}${sisipSuffix}/32180/KP.650/${tahunSpt}`;

      const semuaPelaksana = [
        ...sptPayload.organikTerpilih,
        ...sptPayload.mitraTerpilih,
      ];
      const kepadaDisplay =
        semuaPelaksana.length === 1
          ? semuaPelaksana[0]
          : `${semuaPelaksana[0]} dkk (${semuaPelaksana.length} orang)`;

      const fmtSpt = (iso: string) => {
        const d = new Date(`${iso}T00:00:00`);
        return Number.isNaN(d.getTime())
          ? iso
          : `${d.getDate()} ${BULAN_ID[d.getMonth()]} ${d.getFullYear()}`;
      };
      const sptPeserta = [
        ...sptPayload.organikTerpilih.map((nama) => {
          const detail = sptPayload.organikDetail?.find((p) => p.nama === nama);
          return {
            nama,
            nip: detail?.nip || "",
            jabatan: detail?.jabatan || "Pegawai Organik",
            status: "Organik",
            tujuan: sptPayload.tempatTujuan.trim(),
          };
        }),
        ...sptPayload.mitraTerpilih.map((nama) => {
          const detail = sptPayload.mitraDetail?.find((m) => m.nama === nama);
          return {
            nama,
            nip: detail?.nik || "",
            jabatan: detail?.pekerjaan || "Mitra Statistik",
            status: "Mitra",
            tujuan: sptPayload.tempatTujuan.trim(),
          };
        }),
      ].map((p, idx) => ({ no: idx + 1, ...p }));

      const sptDocxData: SuratTemplateData = {
        jenisSurat: "Surat Perintah/Surat Tugas",
        nomor: nomorResmi,
        sifat: sptPayload.sifat,
        perihal: sptPayload.perihal.trim(),
        nama_kegiatan: sptPayload.perihal.trim(),
        lokasi_pelaksanaan: sptPayload.tempatTujuan.trim(),
        tanggal: tanggalDisplay,
        tanggal_mulai: fmtSpt(sptPayload.tanggalMulai),
        tanggal_selesai: fmtSpt(sptPayload.tanggalSelesai),
        kepada: kepadaDisplay,
        isiSurat: sptPayload.isiSurat.trim(),
        catatan: sptPayload.catatan.trim(),
        useEsign: sptPayload.useEsign,
        peserta: sptPeserta,
      };

      onAddItem({
        id: Date.now(),
        tahun: tahunSpt,
        jenisSurat: "Surat Perintah/Surat Tugas",
        naskahDinas: sptPayload.perihal.trim(),
        nomor: nomorResmi,
        tanggal: tanggalDisplay,
        tanggalSort,
        kepada: kepadaDisplay,
        penginput: "admin3218",
        status: "aktif" as SuratKeluarItem["status"],
        templateData: sptDocxData,
      });

      void downloadSuratDocx(sptDocxData).catch((err) => {
        console.error(err);
        toast.error("Gagal mengunduh file Surat Tugas (.docx).");
      });

      toast.success(
        `Surat Perintah/Surat Tugas berhasil disimpan (${nomorResmi}).`
      );
      onClose();
      return;
    }

    // 3. Nota Dinas / Memorandum
    if (isNotaDinas) {
      if (!ndPayload) return;

      if (ndPayload.isSisip && !ndPayload.tanggalManual) {
        toast.error("Tanggal Surat wajib diisi untuk Surat Sisip.");
        return;
      }
      if (ndPayload.isSisip && ndPayload.tanggalManual > todayISO) {
        toast.error("Tanggal Surat Sisip tidak boleh melewati hari ini.");
        return;
      }
      if (!ndPayload.isiSurat.trim()) {
        toast.error("Isi Surat wajib diisi.");
        return;
      }
      if (!ndPayload.kodeKlasifikasi) {
        toast.error("Silakan pilih Subkode / Klasifikasi arsip.");
        return;
      }
      if (!ndPayload.perihal.trim()) {
        toast.error("Perihal wajib diisi.");
        return;
      }
      if (!ndPayload.kepada.trim()) {
        toast.error("Kepada wajib diisi.");
        return;
      }
      if (!ndPayload.dari.trim()) {
        toast.error("Dari wajib diisi.");
        return;
      }

      const tanggalSort = ndPayload.isSisip
        ? ndPayload.tanggalManual
        : todayISO;
      const baseDate = new Date(`${tanggalSort}T00:00:00`);
      const tahunSurat = ndPayload.isSisip
        ? String(baseDate.getFullYear())
        : tahunAktif;
      const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSurat}`;

      const urut = String(nextSequence).padStart(3, "0");
      const sisipSuffix = ndPayload.isSisip ? ".1" : "";
      const nomorResmi = `ND-${urut}${sisipSuffix}/32180/${ndPayload.kodeKlasifikasi}/${tahunSurat}`;

      onAddItem({
        id: Date.now(),
        tahun: tahunSurat,
        jenisSurat: "Nota Dinas/Memorandum",
        naskahDinas: ndPayload.perihal.trim(),
        nomor: nomorResmi,
        tanggal: tanggalDisplay,
        tanggalSort,
        kepada: ndPayload.kepada.trim(),
        penginput: "admin3218",
        status: "aktif" as SuratKeluarItem["status"],
      });

      void downloadSuratDocx({
        jenisSurat: "Nota Dinas/Memorandum",
        nomor: nomorResmi,
        perihal: ndPayload.perihal.trim(),
        tanggal: tanggalDisplay,
        kepada: ndPayload.kepada.trim(),
        dari: ndPayload.dari.trim(),
        isiSurat: ndPayload.isiSurat.trim(),
      });

      toast.success(`Nota Dinas/Memorandum berhasil disimpan (${nomorResmi}).`);
      onClose();
      return;
    }

    // 4. Surat Undangan Intern
    if (isSuratUndanganIntern) {
      if (!uiPayload) return;
      if (uiPayload.isSisip && !uiPayload.tanggalManual) {
        toast.error("Tanggal Surat wajib diisi untuk Surat Sisip.");
        return;
      }
      if (uiPayload.isSisip && uiPayload.tanggalManual > todayISO) {
        toast.error("Tanggal Surat Sisip tidak boleh melewati hari ini.");
        return;
      }
      if (!uiPayload.isiSurat.trim()) {
        toast.error("Isi Surat wajib diisi.");
        return;
      }
      if (!uiPayload.kodeKlasifikasi) {
        toast.error("Silakan pilih Subkode / Klasifikasi arsip.");
        return;
      }
      if (!uiPayload.sifat) {
        toast.error("Silakan pilih Sifat surat.");
        return;
      }
      if (!uiPayload.perihal.trim()) {
        toast.error("Perihal wajib diisi.");
        return;
      }
      if (!uiPayload.kepada.trim()) {
        toast.error("Kepada wajib diisi.");
        return;
      }

      const tanggalSort = uiPayload.isSisip ? uiPayload.tanggalManual : todayISO;
      const baseDate = new Date(`${tanggalSort}T00:00:00`);
      const tahunSurat = uiPayload.isSisip ? String(baseDate.getFullYear()) : tahunAktif;
      const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSurat}`;
      const urut = String(nextSequence).padStart(3, "0");
      const sisipSuffix = uiPayload.isSisip ? ".1" : "";
      const nomorResmi = `${uiPayload.sifat}-${urut}${sisipSuffix}/32180/${uiPayload.kodeKlasifikasi}/${tahunSurat}`;

      onAddItem({
        id: Date.now(),
        tahun: tahunSurat,
        jenisSurat: "Surat Undangan Intern",
        naskahDinas: uiPayload.perihal.trim(),
        nomor: nomorResmi,
        tanggal: tanggalDisplay,
        tanggalSort,
        kepada: uiPayload.kepada.trim(),
        penginput: "admin3218",
        status: "aktif" as SuratKeluarItem["status"],
      });

      toast.success(`Surat Undangan Intern berhasil disimpan (${nomorResmi}).`);
      onClose();
      return;
    }

    // Surat Undangan Ekstern
    if (isSuratUndanganEkstern) {
      if (!uePayload) return;
      if (uePayload.isSisip && !uePayload.tanggalManual) {
        toast.error("Tanggal Surat wajib diisi untuk Surat Sisip.");
        return;
      }
      if (uePayload.isSisip && uePayload.tanggalManual > todayISO) {
        toast.error("Tanggal Surat Sisip tidak boleh melewati hari ini.");
        return;
      }
      if (!uePayload.isiSurat.trim()) {
        toast.error("Isi Surat wajib diisi.");
        return;
      }
      if (!uePayload.kodeKlasifikasi) {
        toast.error("Silakan pilih Subkode / Klasifikasi arsip.");
        return;
      }
      if (!uePayload.sifat) {
        toast.error("Silakan pilih Sifat surat.");
        return;
      }
      if (!uePayload.perihal.trim()) {
        toast.error("Perihal wajib diisi.");
        return;
      }
      if (!uePayload.kepada.trim()) {
        toast.error("Kepada wajib diisi.");
        return;
      }

      const tanggalSort = uePayload.isSisip ? uePayload.tanggalManual : todayISO;
      const baseDate = new Date(`${tanggalSort}T00:00:00`);
      const tahunSurat = uePayload.isSisip ? String(baseDate.getFullYear()) : tahunAktif;
      const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSurat}`;
      const urut = String(nextSequence).padStart(3, "0");
      const sisipSuffix = uePayload.isSisip ? ".1" : "";
      const nomorResmi = `${uePayload.sifat}-${urut}${sisipSuffix}/32180/${uePayload.kodeKlasifikasi}/${tahunSurat}`;

      onAddItem({
        id: Date.now(),
        tahun: tahunSurat,
        jenisSurat: "Surat Undangan Ekstern",
        naskahDinas: uePayload.perihal.trim(),
        nomor: nomorResmi,
        tanggal: tanggalDisplay,
        tanggalSort,
        kepada: uePayload.kepada.trim(),
        penginput: "admin3218",
        status: "aktif" as SuratKeluarItem["status"],
      });

      toast.success(`Surat Undangan Ekstern berhasil disimpan (${nomorResmi}).`);
      onClose();
      return;
    }

    // Surat Keterangan
    if (isSuratKeterangan) {
      if (!sketPayload) return;
      if (sketPayload.isSisip && !sketPayload.tanggalManual) {
        toast.error("Tanggal Surat wajib diisi untuk Surat Sisip.");
        return;
      }
      if (sketPayload.isSisip && sketPayload.tanggalManual > todayISO) {
        toast.error("Tanggal Surat Sisip tidak boleh melewati hari ini.");
        return;
      }
      if (!sketPayload.isiSurat.trim()) {
        toast.error("Isi Surat wajib diisi.");
        return;
      }
      if (!sketPayload.kodeKlasifikasi) {
        toast.error("Silakan pilih Subkode / Klasifikasi arsip.");
        return;
      }

      const tanggalSort = sketPayload.isSisip ? sketPayload.tanggalManual : todayISO;
      const baseDate = new Date(`${tanggalSort}T00:00:00`);
      const tahunSurat = sketPayload.isSisip ? String(baseDate.getFullYear()) : tahunAktif;
      const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSurat}`;
      const urut = String(nextSequence).padStart(3, "0");
      const sisipSuffix = sketPayload.isSisip ? ".1" : "";
      const nomorResmi = `KET-${urut}${sisipSuffix}/32180/${sketPayload.kodeKlasifikasi}/${tahunSurat}`;

      onAddItem({
        id: Date.now(),
        tahun: tahunSurat,
        jenisSurat: "Surat Keterangan",
        naskahDinas: sketPayload.isiSurat.trim().slice(0, 80),
        nomor: nomorResmi,
        tanggal: tanggalDisplay,
        tanggalSort,
        kepada: "-",
        penginput: "admin3218",
        status: "aktif" as SuratKeluarItem["status"],
      });

      toast.success(`Surat Keterangan berhasil disimpan (${nomorResmi}).`);
      onClose();
      return;
    }

    // Surat Pengantar
    if (isSuratPengantar) {
      if (!spPayload) return;
      if (spPayload.isSisip && !spPayload.tanggalManual) {
        toast.error("Tanggal Surat wajib diisi untuk Surat Sisip.");
        return;
      }
      if (spPayload.isSisip && spPayload.tanggalManual > todayISO) {
        toast.error("Tanggal Surat Sisip tidak boleh melewati hari ini.");
        return;
      }
      if (!spPayload.isiSurat.trim()) {
        toast.error("Isi Surat wajib diisi.");
        return;
      }
      if (!spPayload.kodeKlasifikasi) {
        toast.error("Silakan pilih Subkode / Klasifikasi arsip.");
        return;
      }
      if (!spPayload.kepada.trim()) {
        toast.error("Kepada wajib diisi.");
        return;
      }

      const tanggalSort = spPayload.isSisip ? spPayload.tanggalManual : todayISO;
      const baseDate = new Date(`${tanggalSort}T00:00:00`);
      const tahunSurat = spPayload.isSisip ? String(baseDate.getFullYear()) : tahunAktif;
      const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSurat}`;
      const urut = String(nextSequence).padStart(3, "0");
      const sisipSuffix = spPayload.isSisip ? ".1" : "";
      const nomorResmi = `SP-${urut}${sisipSuffix}/32180/${spPayload.kodeKlasifikasi}/${tahunSurat}`;

      onAddItem({
        id: Date.now(),
        tahun: tahunSurat,
        jenisSurat: "Surat Pengantar",
        naskahDinas: spPayload.isiSurat.trim().slice(0, 80),
        nomor: nomorResmi,
        tanggal: tanggalDisplay,
        tanggalSort,
        kepada: spPayload.kepada.trim(),
        penginput: "admin3218",
        status: "aktif" as SuratKeluarItem["status"],
      });

      toast.success(`Surat Pengantar berhasil disimpan (${nomorResmi}).`);
      onClose();
      return;
    }

    // Laporan
    if (isLaporan) {
      if (!lapPayload) return;
      if (lapPayload.isSisip && !lapPayload.tanggalManual) {
        toast.error("Tanggal Surat wajib diisi untuk Surat Sisip.");
        return;
      }
      if (lapPayload.isSisip && lapPayload.tanggalManual > todayISO) {
        toast.error("Tanggal Surat Sisip tidak boleh melewati hari ini.");
        return;
      }
      if (!lapPayload.isiSurat.trim()) {
        toast.error("Isi Surat wajib diisi.");
        return;
      }

      const tanggalSort = lapPayload.isSisip ? lapPayload.tanggalManual : todayISO;
      const baseDate = new Date(`${tanggalSort}T00:00:00`);
      const tahunSurat = lapPayload.isSisip ? String(baseDate.getFullYear()) : tahunAktif;
      const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSurat}`;
      const urut = String(nextSequence).padStart(3, "0");
      const sisipSuffix = lapPayload.isSisip ? ".1" : "";
      const nomorResmi = `LAP-${urut}${sisipSuffix}/32180/${tahunSurat}`;

      onAddItem({
        id: Date.now(),
        tahun: tahunSurat,
        jenisSurat: "Laporan",
        naskahDinas: lapPayload.isiSurat.trim().slice(0, 80),
        nomor: nomorResmi,
        tanggal: tanggalDisplay,
        tanggalSort,
        kepada: "-",
        penginput: "admin3218",
        status: "aktif" as SuratKeluarItem["status"],
      });

      toast.success(`Laporan berhasil disimpan (${nomorResmi}).`);
      onClose();
      return;
    }

    // Formulir Permintaan
    if (isFormulirPermintaan) {
      if (!fpPayload) return;
      if (fpPayload.isSisip && !fpPayload.tanggalManual) {
        toast.error("Tanggal Surat wajib diisi untuk Surat Sisip.");
        return;
      }
      if (fpPayload.isSisip && fpPayload.tanggalManual > todayISO) {
        toast.error("Tanggal Surat Sisip tidak boleh melewati hari ini.");
        return;
      }
      if (!fpPayload.isiSurat.trim()) {
        toast.error("Isi Surat wajib diisi.");
        return;
      }
      if (!fpPayload.kodeKlasifikasi) {
        toast.error("Silakan pilih Subkode / Klasifikasi arsip.");
        return;
      }
      if (!fpPayload.kepada.trim()) {
        toast.error("Kepada wajib diisi.");
        return;
      }

      const tanggalSort = fpPayload.isSisip ? fpPayload.tanggalManual : todayISO;
      const baseDate = new Date(`${tanggalSort}T00:00:00`);
      const tahunSurat = fpPayload.isSisip ? String(baseDate.getFullYear()) : tahunAktif;
      const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSurat}`;
      const urut = String(nextSequence).padStart(3, "0");
      const sisipSuffix = fpPayload.isSisip ? ".1" : "";
      const nomorResmi = `FP-${urut}${sisipSuffix}/32180/${fpPayload.kodeKlasifikasi}/${tahunSurat}`;

      onAddItem({
        id: Date.now(),
        tahun: tahunSurat,
        jenisSurat: "Formulir Permintaan",
        naskahDinas: fpPayload.isiSurat.trim().slice(0, 80),
        nomor: nomorResmi,
        tanggal: tanggalDisplay,
        tanggalSort,
        kepada: fpPayload.kepada.trim(),
        penginput: "admin3218",
        status: "aktif" as SuratKeluarItem["status"],
      });

      toast.success(`Formulir Permintaan berhasil disimpan (${nomorResmi}).`);
      onClose();
      return;
    }

    // Serah Terima BMN / Persediaan
    if (isSerahTerimaBmn) {
      if (!stPayload) return;
      if (stPayload.isSisip && !stPayload.tanggalManual) {
        toast.error("Tanggal Surat wajib diisi untuk Surat Sisip.");
        return;
      }
      if (stPayload.isSisip && stPayload.tanggalManual > todayISO) {
        toast.error("Tanggal Surat Sisip tidak boleh melewati hari ini.");
        return;
      }
      if (stPayload.jenisSerahTerima === "persediaan") {
        if (
          !stPayload.namaPihakPertama.trim() ||
          !stPayload.nipPihakPertama.trim() ||
          !stPayload.jabatanPihakPertama.trim()
        ) {
          toast.error("Lengkapi data Pihak Pertama.");
          return;
        }
        const barangKosong = stPayload.barangPersediaan.some(
          (b) => !b.namaBarang.trim() || !b.satuan.trim() || !b.vol.trim()
        );
        if (barangKosong) {
          toast.error("Lengkapi Nama Barang, Satuan, dan Vol pada daftar persediaan.");
          return;
        }
      } else {
        const bmnKosong = stPayload.barangBmn.some(
          (b) => !b.jenisKodeBarang.trim() || !b.merk.trim()
        );
        if (bmnKosong) {
          toast.error("Lengkapi Jenis / Kode Barang dan Merk pada daftar BMN.");
          return;
        }
      }

      if (
        !stPayload.namaPihakKedua.trim() ||
        !stPayload.nipPihakKedua.trim() ||
        !stPayload.jabatanPihakKedua.trim()
      ) {
        toast.error("Lengkapi data Pihak Kedua.");
        return;
      }
      if (!stPayload.kodeKlasifikasi) {
        toast.error("Silakan pilih Subkode / Klasifikasi arsip.");
        return;
      }

      const tanggalSort = stPayload.isSisip ? stPayload.tanggalManual : todayISO;
      const baseDate = new Date(`${tanggalSort}T00:00:00`);
      const tahunSurat = stPayload.isSisip ? String(baseDate.getFullYear()) : tahunAktif;
      const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSurat}`;
      const urut = String(nextSequence).padStart(3, "0");
      const sisipSuffix = stPayload.isSisip ? ".1" : "";
      const nomorResmi = `BAST-${urut}${sisipSuffix}/32180/${stPayload.kodeKlasifikasi}/${tahunSurat}`;
      const labelJenis =
        stPayload.jenisSerahTerima === "persediaan"
          ? "Serah Terima Barang Persediaan"
          : "Serah Terima Barang Milik Negara (BMN)";

      onAddItem({
        id: Date.now(),
        tahun: tahunSurat,
        jenisSurat: "Serah Terima BMN / Persediaan",
        naskahDinas: labelJenis,
        nomor: nomorResmi,
        tanggal: tanggalDisplay,
        tanggalSort,
        kepada: stPayload.namaPihakKedua.trim(),
        penginput: "admin3218",
        status: "aktif" as SuratKeluarItem["status"],
      });

      toast.success(`${labelJenis} berhasil disimpan (${nomorResmi}).`);
      onClose();
      return;
    }

    // 4. Surat Dinas (dan jenis surat lainnya yang memakai kerangka Surat Dinas)
    if (!sdPayload) return;

    if (sdPayload.isSisip && !sdPayload.tanggalManual) {
      toast.error("Tanggal Surat wajib diisi untuk Surat Sisip.");
      return;
    }
    if (sdPayload.isSisip && sdPayload.tanggalManual > todayISO) {
      toast.error("Tanggal Surat Sisip tidak boleh melewati hari ini.");
      return;
    }
    if (!sdPayload.isiSurat.trim()) {
      toast.error("Isi Surat wajib diisi.");
      return;
    }
    if (!sdPayload.kodeKlasifikasi) {
      toast.error("Silakan pilih Subkode / Klasifikasi arsip.");
      return;
    }
    if (!sdPayload.sifat) {
      toast.error("Silakan pilih Sifat surat.");
      return;
    }
    if (!sdPayload.perihal.trim()) {
      toast.error("Perihal wajib diisi.");
      return;
    }
    if (!sdPayload.kepada.trim()) {
      toast.error("Kepada wajib diisi.");
      return;
    }

    const tanggalSort = sdPayload.isSisip ? sdPayload.tanggalManual : todayISO;
    const baseDate = new Date(`${tanggalSort}T00:00:00`);
    const tahunSurat = sdPayload.isSisip
      ? String(baseDate.getFullYear())
      : tahunAktif;
    const tanggalDisplay = `${baseDate.getDate()} ${BULAN_ID[baseDate.getMonth()]} ${tahunSurat}`;

    const urut = String(nextSequence).padStart(3, "0");
    const sisipSuffix = sdPayload.isSisip ? ".1" : "";
    const nomorResmi = `${sdPayload.sifat}-${urut}${sisipSuffix}/32180/${sdPayload.kodeKlasifikasi}/${tahunSurat}`;

    onAddItem({
      id: Date.now(),
      tahun: tahunSurat,
      jenisSurat,
      naskahDinas: sdPayload.perihal.trim(),
      nomor: nomorResmi,
      tanggal: tanggalDisplay,
      tanggalSort,
      kepada: sdPayload.kepada.trim(),
      penginput: "admin3218",
      status: "aktif" as SuratKeluarItem["status"],
    });

    void downloadSuratDocx({
      jenisSurat,
      nomor: nomorResmi,
      sifat: sdPayload.sifat,
      perihal: sdPayload.perihal.trim(),
      tanggal: tanggalDisplay,
      kepada: sdPayload.kepada.trim(),
      isiSurat: sdPayload.isiSurat.trim(),
      catatan: sdPayload.catatan.trim(),
      useEsign: sdPayload.useEsign,
    });

    toast.success(`${jenisSurat} berhasil disimpan (${nomorResmi}).`);
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] w-[95vw] max-w-[780px] overflow-x-hidden overflow-y-auto p-6 sm:max-w-[780px]">
        <DialogHeader className="space-y-1 text-left">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
              <FileText className="h-4 w-4" />
            </div>
            <DialogTitle className="text-lg font-semibold text-foreground">
              {isSuratKeputusan
                ? "Tambah Surat Keputusan"
                : "Tambah Surat Keluar"}
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            Tanggal biasanya diisi otomatis. Surat Sisip dapat memakai tanggal
            manual. Nomor resmi baru ditetapkan saat disimpan.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {/* Pilihan Jenis Surat */}
          <div className="grid min-w-0 gap-1.5">
            <Label htmlFor="jenis-surat" className="text-xs font-medium">
              Jenis Surat
            </Label>
            <Select
              value={jenisSurat}
              onValueChange={(val: string | null) => val && setJenisSurat(val)}
            >
              <SelectTrigger
                id="jenis-surat"
                className="h-9 w-full overflow-hidden focus:ring-primary"
              >
                <SelectValue placeholder="Pilih jenis surat">
                  <span className="block min-w-0 flex-1 truncate text-left">
                    {jenisSurat}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {jenisOptions.map((jenis) => (
                  <SelectItem key={jenis} value={jenis}>
                    {jenis}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isSuratKeputusan ? (
            <SuratKeputusanForm
              tahunSurat={tahunAktif}
              daftarSkSebelumnya={daftarSkSebelumnya}
              onChange={setSkPayload}
            />
          ) : isSuratPerintahTugas ? (
            <SuratPerintahTugasForm
              tahunSurat={tahunAktif}
              onChange={setSptPayload}
            />
          ) : isNotaDinas ? (
            <NotaDinasForm
              tahunSurat={tahunAktif}
              onChange={setNdPayload}
            />
          ) : isSuratUndanganIntern ? (
            <SuratUndanganInternForm
              tahunSurat={tahunAktif}
              onChange={setUiPayload}
            />
          ) : isSuratUndanganEkstern ? (
            <SuratUndanganEksternForm
              tahunSurat={tahunAktif}
              onChange={setUePayload}
            />
          ) : isSuratKeterangan ? (
            <SuratKeteranganForm
              tahunSurat={tahunAktif}
              onChange={setSketPayload}
            />
          ) : isSuratPengantar ? (
            <SuratPengantarForm
              tahunSurat={tahunAktif}
              onChange={setSpPayload}
            />
          ) : isLaporan ? (
            <LaporanForm
              tahunSurat={tahunAktif}
              onChange={setLapPayload}
            />
          ) : isFormulirPermintaan ? (
            <FormulirPermintaanForm
              tahunSurat={tahunAktif}
              onChange={setFpPayload}
            />
          ) : isSerahTerimaBmn ? (
            <SerahTerimaBmnForm
              tahunSurat={tahunAktif}
              onChange={setStPayload}
            />
          ) : (
            <SuratDinasForm
              tahunSurat={tahunAktif}
              onChange={setSdPayload}
            />
          )}
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="gap-1.5"
          >
            <X className="h-3.5 w-3.5" />
            Batal
          </Button>
          <Button
            type="button"
            onClick={handleSimpan}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Simpan dan Tetapkan Nomor
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
