"use client";

import { useEffect, useState } from "react";

export function NomorUrut({ sisip, tanggal }: { sisip?: boolean; tanggal?: string }) {
  const [urut, setUrut] = useState<string | null>(null);

  useEffect(() => {
    let aktif = true;
    queueMicrotask(() => aktif && setUrut(null));
    fetch(`/api/surat-undangan/nomor-berikutnya?sisip=${sisip ? 1 : 0}&tanggal=${tanggal ?? ""}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => aktif && setUrut(data?.urut ?? null))
      .catch(() => {});
    return () => {
      aktif = false;
    };
  }, [sisip, tanggal]);

  return <>{urut ?? "[nomor]"}</>;
}
