import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import { saveAs } from "file-saver";

export interface SuratTemplateData {
  jenisSurat: string;
  nomor?: string;
  nomor_surat?: string;
  sifat?: string;
  lampiran?: string;
  perihal: string;
  tanggal?: string;
  tanggal_surat?: string;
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
}

const TEMPLATE_MAP: Record<string, string> = {
  "Surat Keputusan": "/templates/surat-keputusan.docx",
  "Surat Perintah/Surat Tugas": "/templates/surat-perintah-tugas.docx",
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
    tanggal_pelaksanaan: tanggalFinal,
    kepada: data.kepada,
    dari: data.dari || "",
    isi_surat: isiFinal,
    catatan: data.catatan || "",
    jabatan_penandatangan:
      data.jabatan_penandatangan || "Kepala Badan Pusat Statistik",
    nama_penandatangan:
      data.nama_penandatangan || "Kepala BPS Kabupaten Pangandaran",
    nip_penandatangan: data.nip_penandatangan || "19770503 200003 2 001",
    menimbang: data.menimbang || [],
    mengingat: data.mengingat || [],
    peserta: data.peserta || [],
    barang: data.barang || [],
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
