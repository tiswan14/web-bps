"use client";

import { useEffect, useState } from "react";

export function NomorPreview({ bmn, tanggal }: { bmn: boolean; tanggal?: string }) {
  const [list, setList] = useState<{ tahun: number; nomorUrut: number }[] | null>(null);
  const tahun = tanggal?.slice(0, 4);

  useEffect(() => {
    let aktif = true;
    fetch(`/api/berita-acara${bmn ? "?jenis=BMN" : ""}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const data = Array.isArray(json) ? json : json?.data;
        if (aktif && Array.isArray(data)) setList(data);
      })
      .catch(() => {});
    return () => {
      aktif = false;
    };
  }, [bmn]);

  const nomor =
    list && tahun
      ? String(
          Math.max(0, ...list.filter((d) => d.tahun === Number(tahun)).map((d) => d.nomorUrut)) + 1,
        ).padStart(3, "0")
      : "[nomor]";

  return <>{`${nomor}/32180/${bmn ? "BAST-BMN" : "BAST"}/${tahun || "[tahun]"}`}</>;
}
