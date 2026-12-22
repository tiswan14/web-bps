import { Archive, FileClock, Lock, Mail, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const SIFAT = {
  B: ["Biasa", Mail],
  T: ["Terbatas", Lock],
  R: ["Rahasia", ShieldAlert],
  SR: ["Sangat Rahasia", ShieldAlert],
} as const;

export function SifatBadge({ sifat }: { sifat: string }) {
  const [label, Icon] = SIFAT[sifat as keyof typeof SIFAT] ?? SIFAT.B;
  return <Badge variant="secondary" className="gap-1"><Icon className="size-3" />{label}</Badge>;
}

export function StatusBadge({ status }: { status: string }) {
  const arsip = status === "DIARSIPKAN";
  const Icon = arsip ? Archive : FileClock;
  const warna = arsip
    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
    : "border-amber-500/30 bg-amber-500/10 text-amber-600";
  return (
    <Badge variant="outline" className={`gap-1 ${warna}`}>
      <Icon className="size-3" />{arsip ? "Diarsipkan" : "Draft"}
    </Badge>
  );
}
