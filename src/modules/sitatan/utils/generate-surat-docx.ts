import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import { saveAs } from "file-saver";

export interface RincianHonorItem {
  uraian: string;
  besaran: string;
  satuan: string;
}

export interface PetugasSkItem {
  no: number | string;
  nama: string;
  jabatan: string;
  status: string;
}

export interface SuratTemplateData {
  jenisSurat: string;
  nomor?: string;
  nomor_surat?: string;
  sifat?: string;
  lampiran?: string;
  perihal: string;
  tanggal?: string;
  tanggal_surat?: string;
  tanggal_pelaksanaan?: string;
  tanggal_pelaksanaan_upper?: string;
  kepada: string;
  dari?: string;
  isiSurat?: string;
  isi_surat?: string;
  catatan?: string;
  useEsign?: boolean;
  jabatan_penandatangan?: string;
  nama_penandatangan?: string;
  nip_penandatangan?: string;
  menimbang?: Array<{ label?: string; huruf?: string; isi: string }>;
  mengingat?: Array<{ label?: string; nomor?: string; isi: string }>;
  peserta?: Array<Record<string, string | number>>;
  barang?: Array<Record<string, string | number>>;
  // Field khusus Surat Tugas
  nama_kegiatan?: string;
  nama_kegiatan_upper?: string;
  lokasi_pelaksanaan?: string;
  // Field khusus Surat Keputusan
  nomor_sk?: string;
  tahun_anggaran?: string;
  tentang?: string;
  tentang_upper?: string;
  tentang_title?: string;
  dasar_uu_apbn?: string;
  rincian_honor?: RincianHonorItem[];
  tanggal_mulai?: string;
  tanggal_selesai?: string;
  nomor_dipa?: string;
  tempat_surat?: string;
  petugas?: PetugasSkItem[];
}

const TEMPLATE_MAP: Record<string, string> = {
  "Surat Keputusan": "/templates/surat-keputusan.docx",
  "Surat Perintah/Surat Tugas": "/templates/surat-tugas.docx",
  "Surat Dinas": "/templates/surat-dinas.docx",
  "Nota Dinas/Memorandum": "/templates/nota-dinas.docx",
  "Surat Undangan Intern": "/templates/surat-undangan-intern.docx",
  "Surat Undangan Ekstern": "/templates/surat-undangan-ekstern.docx",
  "Surat Keterangan": "/templates/surat-keterangan.docx",
  "Surat Pengantar": "/templates/surat-pengantar.docx",
  "Laporan": "/templates/laporan.docx",
  "Formulir Permintaan": "/templates/formulir-permintaan.docx",
  "Serah Terima BMN/Persediaan": "/templates/serah-terima-bmn.docx",
};

const SIFAT_MAP: Record<string, string> = {
  B: "Biasa",
  T: "Terbatas",
  R: "Rahasia",
  SR: "Sangat Rahasia",
};

const DASAR_UU_APBN_BY_YEAR: Record<string, string> = {
  "2026":
    "Undang-Undang Nomor 17 Tahun 2025 tentang Anggaran Pendapatan dan Belanja Negara Tahun Anggaran 2026 (Lembaran Negara Republik Indonesia Tahun 2025 Nomor 179, Tambahan Lembaran Negara Republik Indonesia Nomor 7144);",
};

const CONJUNCTIONS_ID = new Set([
  "dan",
  "di",
  "ke",
  "dari",
  "yang",
  "untuk",
  "pada",
  "atau",
  "dalam",
  "dengan",
  "serta",
  "terhadap",
]);

const ACRONYMS_ID = new Set([
  "SKLNP",
  "SKPS",
  "SKTNP",
  "BPS",
  "KPA",
  "PPK",
  "DIPA",
  "POK",
  "APBN",
  "APBD",
  "SPPD",
  "SPD",
  "BMN",
  "ASN",
  "PNS",
  "PPPK",
  "ST",
  "SE",
  "SP",
  "SBR",
  "SUSENAS",
  "SAKERNAS",
  "UP",
  "GU",
  "TU",
  "LS",
  "KTP",
  "NIK",
  "NIP",
  "KK",
  "O-B",
  "OB",
  "OK",
  "SK",
  "BA",
  "ND",
  "LPJ",
  "SPJ",
  "LRA",
  "KAK",
  "RAB",
]);

function formatTitleWord(raw: string, isFirst: boolean): string {
  const match = raw.match(/^([("'\[]*)(.*?)([)"'\].,;:]*)$/);
  if (!match) return raw;
  const [, prefix, core, suffix] = match;
  if (!core) return raw;

  if (core.includes("/")) {
    const parts = core
      .split("/")
      .map((part, idx) => formatTitleWord(part, isFirst && idx === 0));
    return `${prefix}${parts.join("/")}${suffix}`;
  }

  const upper = core.toUpperCase();
  const lower = core.toLowerCase();
  if (lower === "s.d") return `${prefix}${lower}${suffix}`;
  if (
    ACRONYMS_ID.has(upper) ||
    (/^[A-Z]{2,}$/.test(upper) && !/[AEIOU]/.test(upper))
  ) {
    return `${prefix}${upper}${suffix}`;
  }
  if (!isFirst && CONJUNCTIONS_ID.has(lower)) {
    return `${prefix}${lower}${suffix}`;
  }
  return `${prefix}${lower.charAt(0).toUpperCase()}${lower.slice(1)}${suffix}`;
}

function formatTentangTitle(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  // Jika sudah mixed-case dari form, pertahankan apa adanya.
  if (trimmed !== trimmed.toLocaleUpperCase("id-ID")) return trimmed;
  return trimmed
    .split(/\s+/)
    .map((word, index) => formatTitleWord(word, index === 0))
    .join(" ");
}

function extractNomorSk(nomor: string): string {
  const trimmed = nomor.trim();
  if (!trimmed) return "";
  return trimmed.split("/")[0].trim();
}

function extractTahunAnggaran(tanggal: string, nomor: string): string {
  const fromTanggal = tanggal.match(/\b(20\d{2})\b/);
  if (fromTanggal) return fromTanggal[1];
  const fromNomor = nomor.match(/\b(20\d{2})\b/);
  if (fromNomor) return fromNomor[1];
  return String(new Date().getFullYear());
}

function formatLokasiPelaksanaan(raw?: string): string {
  const trimmed = raw?.trim();
  if (!trimmed) return "";
  return /^di\s+/i.test(trimmed) ? ` ${trimmed}` : ` di ${trimmed}`;
}

export async function downloadSuratDocx(data: SuratTemplateData) {
  const templateUrl =
    TEMPLATE_MAP[data.jenisSurat] || "/templates/surat-dinas.docx";

  const response = await fetch(templateUrl);
  if (!response.ok) {
    throw new Error(`Template tidak ditemukan: ${templateUrl}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const zip = new PizZip(arrayBuffer);

  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
    delimiters: {
      start: "{{",
      end: "}}",
    },
    nullGetter() {
      return "";
    },
  });

  const nomorFinal = data.nomor_surat || data.nomor || "";
  const tanggalFinal = data.tanggal_surat || data.tanggal || "";
  const tanggalPelaksanaanFinal = data.tanggal_pelaksanaan || tanggalFinal;
  const namaKegiatanFinal = data.nama_kegiatan || data.perihal;
  const tentangFinal = data.tentang || data.perihal;
  const tahunAnggaranFinal =
    data.tahun_anggaran || extractTahunAnggaran(tanggalFinal, nomorFinal);
  const namaPenandatangan =
    data.nama_penandatangan || "Yudi Muhammad Nur Rakhmatillah, S.IP";
  const isiFinal =
    data.isi_surat ||
    data.isiSurat ||
    `Sehubungan dengan ${data.perihal}, bersama ini kami sampaikan hal-hal terkait pelaksanaan kegiatan dimaksud di lingkungan Badan Pusat Statistik Kabupaten Pangandaran.`;

  doc.render({
    nomor_surat: nomorFinal,
    jenis_surat: data.jenisSurat,
    sifat: (data.sifat && SIFAT_MAP[data.sifat]) || data.sifat || "Biasa",
    lampiran: data.lampiran || "-",
    perihal: data.perihal,
    hal: data.perihal,
    tanggal_surat: tanggalFinal,
    tanggal_pelaksanaan: tanggalPelaksanaanFinal,
    tanggal_pelaksanaan_upper: (
      data.tanggal_pelaksanaan_upper || tanggalPelaksanaanFinal
    ).toLocaleUpperCase("id-ID"),
    kepada: data.kepada,
    dari: data.dari || "",
    isi_surat: isiFinal,
    catatan: data.catatan || "",
    jabatan_penandatangan:
      data.jabatan_penandatangan || "Kepala Badan Pusat Statistik",
    nama_penandatangan: namaPenandatangan,
    nama_penandatangan_upper: namaPenandatangan.toLocaleUpperCase("id-ID"),
    nip_penandatangan: data.nip_penandatangan || "19730906 199903 1 002",
    menimbang: data.menimbang || [],
    mengingat: data.mengingat || [],
    peserta: data.peserta || [],
    barang: data.barang || [],
    // Field khusus Surat Tugas
    nama_kegiatan: namaKegiatanFinal,
    nama_kegiatan_upper: (
      data.nama_kegiatan_upper || namaKegiatanFinal
    ).toLocaleUpperCase("id-ID"),
    lokasi_pelaksanaan: formatLokasiPelaksanaan(data.lokasi_pelaksanaan),
    // Field khusus Surat Keputusan
    nomor_sk: data.nomor_sk || extractNomorSk(nomorFinal),
    tahun_anggaran: tahunAnggaranFinal,
    tentang: tentangFinal,
    tentang_upper: tentangFinal.toLocaleUpperCase("id-ID"),
    tentang_title: data.tentang_title || formatTentangTitle(tentangFinal),
    dasar_uu_apbn:
      data.dasar_uu_apbn ?? DASAR_UU_APBN_BY_YEAR[tahunAnggaranFinal] ?? "",
    rincian_honor: data.rincian_honor || [],
    tanggal_mulai: data.tanggal_mulai || tanggalFinal,
    tanggal_selesai: data.tanggal_selesai || tanggalFinal,
    nomor_dipa: data.nomor_dipa || "",
    tempat_surat: data.tempat_surat || "PANGANDARAN",
    petugas: data.petugas || [],
  });

  const outBlob = doc.getZip().generate({
    type: "blob",
    mimeType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });

  const safeJenis = data.jenisSurat.replace(/\//g, "-");
  const safeNomor = nomorFinal.replace(/\//g, "-");
  saveAs(outBlob, `${safeJenis}_${safeNomor}.docx`);
}
