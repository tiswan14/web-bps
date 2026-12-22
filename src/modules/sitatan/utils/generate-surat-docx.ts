import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import { saveAs } from "file-saver";

export interface RincianHonorItem {
  uraian: string;
  besaran: string | number;
  satuan: string;
}

export interface PetugasSkItem {
  no: string | number;
  nama: string;
  jabatan: string;
  status: string;
}

export interface SuratTemplateData {
  jenisSurat: string;
  nomor?: string;
  nomor_surat?: string;
  nomor_sk?: string;
  tahun_anggaran?: string;
  sifat?: string;
  lampiran?: string;
  perihal: string;
  tentang?: string;
  tentang_upper?: string;
  tentang_title?: string;
  dasar_uu_apbn?: string;
  rincian_honor?: RincianHonorItem[];
  tanggal?: string;
  tanggal_surat?: string;
  tanggal_mulai?: string;
  tanggal_selesai?: string;
  nomor_dipa?: string;
  tempat_surat?: string;
  kepada: string;
  dari?: string;
  isiSurat?: string;
  isi_surat?: string;
  catatan?: string;
  useEsign?: boolean;
  jabatan_penandatangan?: string;
  nama_penandatangan?: string;
  nama_penandatangan_upper?: string;
  nip_penandatangan?: string;
  menimbang?: Array<{ label?: string; huruf?: string; isi: string }>;
  mengingat?: Array<{ label?: string; nomor?: string; isi: string }>;
  nama_kegiatan?: string;
  nama_kegiatan_upper?: string;
  lokasi_pelaksanaan?: string;
  tanggal_pelaksanaan?: string;
  tanggal_pelaksanaan_upper?: string;
  petugas?: PetugasSkItem[];
  peserta?: Array<Record<string, string | number>>;
  barang?: Array<Record<string, string | number>>;
}

const TEMPLATE_MAP: Record<string, string> = {
  "Surat Keputusan": "/templates/surat-keputusan.docx",
  "Surat Perintah/Surat Tugas": "/templates/surat-tugas-template.docx",
  "Surat Dinas": "/templates/surat-dinas-template.docx",
  "Nota Dinas/Memorandum": "/templates/nota-dinas.docx",
  "Surat Undangan Intern": "/templates/surat-undangan-intern.docx",
  "Surat Undangan Ekstern": "/templates/surat-undangan-ekstern.docx",
  "Surat Keterangan": "/templates/surat-keterangan.docx",
  "Surat Pengantar": "/templates/surat-pengantar.docx",
  "Laporan": "/templates/laporan.docx",
  "Formulir Permintaan": "/templates/formulir-permintaan.docx",
  "Serah Terima BMN/Persediaan": "/templates/serah-terima-bmn.docx",
};

const DASAR_UU_APBN: Record<string, string> = {
  "2026":
    "Undang-Undang Nomor 17 Tahun 2025 tentang Anggaran Pendapatan dan Belanja Negara Tahun Anggaran 2026 (Lembaran Negara Republik Indonesia Tahun 2025 Nomor 179, Tambahan Lembaran Negara Republik Indonesia Nomor 7144);",
  "2027":
    "Undang-Undang Nomor 26 Tahun 2026 tentang Anggaran Pendapatan dan Belanja Negara Tahun Anggaran 2027 (Lembaran Negara Republik Indonesia Tahun 2026 Nomor 178, Tambahan Lembaran Negara Republik Indonesia Nomor 7221);",
};

const SIFAT_MAP: Record<string, string> = {
  B: "Biasa",
  T: "Terbatas",
  R: "Rahasia",
  SR: "Sangat Rahasia",
};

function toTitleCase(value: string) {
  return value.toLowerCase().replace(/\b([a-z])/g, (char) => char.toUpperCase());
}

function formatRupiah(value: string | number) {
  if (typeof value === "number") {
    return `Rp${value.toLocaleString("id-ID")}`;
  }
  return value;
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
    nullGetter(part) {
      if (part?.value) {
        console.warn(`[generate-surat-docx] Tag belum ada data: {{${part.value}}}`);
      }
      return "";
    },
  });

  const nomorFinal = data.nomor_surat || data.nomor || "";
  const tanggalFinal = data.tanggal_surat || data.tanggal || "";
  const isiFinal =
    data.isi_surat ||
    data.isiSurat ||
    `Sehubungan dengan ${data.perihal}, bersama ini kami sampaikan hal-hal terkait pelaksanaan kegiatan dimaksud di lingkungan Badan Pusat Statistik Kabupaten Pangandaran.`;

  const nomorSkFinal =
    data.nomor_sk || nomorFinal.split("/")[0]?.trim() || nomorFinal;
  const tahunAnggaranFinal =
    data.tahun_anggaran ||
    nomorFinal.match(/\b(20\d{2})\b/)?.[1] ||
    tanggalFinal.match(/\b(20\d{2})\b/)?.[1] ||
    String(new Date().getFullYear());

  const tentangBase = (data.tentang || data.perihal || "").trim();
  const tentangUpperFinal = (data.tentang_upper || tentangBase).toUpperCase();
  const tentangTitleFinal =
    data.tentang_title || (tentangBase ? toTitleCase(tentangBase) : "");

  const namaPenandatanganFinal =
    data.nama_penandatangan || "Yudi Muhammad Nur Rakhmatillah, S.IP";
  const namaPenandatanganUpperFinal = (
    data.nama_penandatangan_upper || namaPenandatanganFinal
  ).toUpperCase();

  const namaKegiatanFinal = (data.nama_kegiatan || data.perihal || "").trim();
  const namaKegiatanUpperFinal = (
    data.nama_kegiatan_upper || namaKegiatanFinal
  ).toUpperCase();

  const tanggalPelaksanaanFinal =
    data.tanggal_pelaksanaan ||
    (data.tanggal_mulai && data.tanggal_selesai
      ? data.tanggal_mulai === data.tanggal_selesai
        ? data.tanggal_mulai
        : `${data.tanggal_mulai} s.d. ${data.tanggal_selesai}`
      : tanggalFinal);
  const tanggalPelaksanaanUpperFinal = (
    data.tanggal_pelaksanaan_upper || tanggalPelaksanaanFinal
  ).toUpperCase();

  const lokasiRaw = (data.lokasi_pelaksanaan || "").trim();
  const pesertaFinal = (data.peserta || []).map((item, idx) => ({
    ...item,
    no: item.no ?? idx + 1,
    jabatan: item.jabatan || "",
    asal_kecamatan: item.asal_kecamatan || item.tujuan || lokasiRaw,
  }));

  const isSuratTugas = data.jenisSurat === "Surat Perintah/Surat Tugas";
  const defaultMenimbangTugas = [
    {
      label: "Menimbang :",
      huruf: "1.",
      isi: `Matriks Perjalanan Dinas Badan Pusat Statistik Kabupaten Pangandaran Tahun ${tahunAnggaranFinal};`,
    },
    {
      label: "",
      huruf: "2.",
      isi: `Bahwa sehubungan dengan angka 1 (satu), perlu menugaskan ${
        pesertaFinal.length > 0 ? `${pesertaFinal.length} orang ` : ""
      }petugas Badan Pusat Statistik Kabupaten Pangandaran untuk melaksanakan ${namaKegiatanFinal}${
        lokasiRaw ? ` di ${lokasiRaw}` : ""
      }.`,
    },
  ];
  const defaultMengingatTugas = [
    {
      label: "Mengingat :",
      nomor: "1.",
      isi: "Undang-Undang Nomor 16 Tahun 1997 tentang Statistik;",
    },
    {
      label: "",
      nomor: "2.",
      isi:
        data.dasar_uu_apbn ||
        DASAR_UU_APBN[tahunAnggaranFinal] ||
        `Undang-Undang Anggaran Pendapatan dan Belanja Negara Tahun Anggaran ${tahunAnggaranFinal};`,
    },
    {
      label: "",
      nomor: "3.",
      isi: "Peraturan Presiden Republik Indonesia Nomor 86 Tahun 2007 tentang Badan Pusat Statistik;",
    },
    {
      label: "",
      nomor: "4.",
      isi: "Peraturan Badan Pusat Statistik Nomor 5 Tahun 2023 tentang Organisasi dan Tata Kerja BPS Provinsi dan BPS Kabupaten/Kota.",
    },
  ];

  doc.render({
    nomor_surat: nomorFinal,
    jenis_surat: data.jenisSurat,
    sifat: (data.sifat && SIFAT_MAP[data.sifat]) || data.sifat || "Biasa",
    lampiran: data.lampiran || "-",
    perihal: data.perihal,
    hal: data.perihal,
    tanggal_surat: tanggalFinal,
    tanggal_pelaksanaan: tanggalPelaksanaanFinal,
    tanggal_pelaksanaan_upper: tanggalPelaksanaanUpperFinal,
    nama_kegiatan: namaKegiatanFinal,
    nama_kegiatan_upper: namaKegiatanUpperFinal,
    lokasi_pelaksanaan: lokasiRaw,
    kepada: data.kepada,
    dari: data.dari || "",
    isi_surat: isiFinal,
    catatan: data.catatan || "",
    jabatan_penandatangan:
      data.jabatan_penandatangan || "Kepala Badan Pusat Statistik",
    nama_penandatangan: namaPenandatanganFinal,
    nip_penandatangan: data.nip_penandatangan || "19730906 199903 1 002",
    menimbang: data.menimbang?.length
      ? data.menimbang
      : isSuratTugas
        ? defaultMenimbangTugas
        : [],
    mengingat: data.mengingat?.length
      ? data.mengingat
      : isSuratTugas
        ? defaultMengingatTugas
        : [],
    peserta: pesertaFinal,
    barang: data.barang || [],
    nomor_sk: nomorSkFinal,
    tahun_anggaran: tahunAnggaranFinal,
    tentang: tentangBase,
    tentang_upper: tentangUpperFinal,
    tentang_title: tentangTitleFinal,
    dasar_uu_apbn: data.dasar_uu_apbn || DASAR_UU_APBN[tahunAnggaranFinal] || "",
    rincian_honor: (data.rincian_honor || []).map((item) => ({
      ...item,
      besaran: formatRupiah(item.besaran),
    })),
    tanggal_mulai: data.tanggal_mulai || "",
    tanggal_selesai: data.tanggal_selesai || "",
    nomor_dipa: data.nomor_dipa || "",
    tempat_surat: (data.tempat_surat || "PANGANDARAN").toUpperCase(),
    nama_penandatangan_upper: namaPenandatanganUpperFinal,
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
