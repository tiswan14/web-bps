import { randomUUID } from "crypto";
import { del, get, put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export async function uploadArsipSuratKeterangan(id: string, file: File) {
  if (!file || file.size === 0) {
    throw new Error("File arsip wajib dipilih.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran file arsip maksimal 10 MB.");
  }

  const existing = await prisma.suratKeterangan.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Data Surat Keterangan tidak ditemukan.");
  }

  const oldArsip = await prisma.suratKeteranganArsip.findUnique({
    where: { suratKeteranganId: id },
  });

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const pathname = `arsip/surat-keterangan/${id}/${Date.now()}-${safeName}`;
  const mimeType = file.type || "application/pdf";

  const blob = await put(pathname, file, {
    access: "private",
    addRandomSuffix: true,
    contentType: mimeType,
  });

  if (oldArsip?.pathname) {
    await del(oldArsip.pathname).catch(() => null);
  }

  const arsip = await prisma.suratKeteranganArsip.upsert({
    where: { suratKeteranganId: id },
    update: {
      pathname: blob.pathname,
      namaFile: file.name,
      mimeType,
      ukuran: BigInt(file.size),
      uploadedAt: new Date(),
    },
    create: {
      id: randomUUID(),
      suratKeteranganId: id,
      pathname: blob.pathname,
      namaFile: file.name,
      mimeType,
      ukuran: BigInt(file.size),
      uploadedAt: new Date(),
    },
  });

  return {
    ...arsip,
    ukuran: Number(arsip.ukuran),
  };
}

export async function getStreamArsipSuratKeterangan(id: string) {
  const arsip = await prisma.suratKeteranganArsip.findUnique({
    where: { suratKeteranganId: id },
  });

  if (!arsip || !arsip.pathname) {
    throw new Error("File arsip belum tersedia.");
  }

  const result = await get(arsip.pathname, { access: "private" });
  if (!result || result.statusCode !== 200 || !result.stream) {
    throw new Error("Gagal mengambil file arsip dari penyimpanan.");
  }

  return {
    stream: result.stream,
    contentType: arsip.mimeType || result.blob.contentType || "application/pdf",
    fileName: arsip.namaFile || `arsip-surat-keterangan-${id}.pdf`,
  };
}

export async function hapusArsipSuratKeterangan(id: string) {
  const arsip = await prisma.suratKeteranganArsip.findUnique({
    where: { suratKeteranganId: id },
  });

  if (!arsip) {
    throw new Error("File arsip tidak ditemukan.");
  }

  if (arsip.pathname) {
    await del(arsip.pathname).catch(() => null);
  }

  await prisma.suratKeteranganArsip.delete({
    where: { suratKeteranganId: id },
  });

  return { deleted: true };
}
