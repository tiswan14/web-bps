"use client";

import { useEffect, useState } from "react";

export function NomorUrut() {
  const [nomor, setNomor] = useState("[nomor]");

  useEffect(() => {
    fetch("/api/nota-dinas/nomor-berikutnya", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data && setNomor(String(data.nomorUrut).padStart(3, "0")))
      .catch(() => {});
  }, []);

  return <>{nomor}</>;
}
