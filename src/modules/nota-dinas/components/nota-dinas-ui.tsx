"use client";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";

export function Kepala({ Icon, judul, ket }: { Icon: LucideIcon; judul: string; ket: string }) {
  return (
    <div className="flex shrink-0 items-center gap-3 border-b bg-primary/5 p-5 pr-12">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Icon className="size-5" /></div>
      <div className="min-w-0">
        <DialogTitle className="text-base font-semibold">{judul}</DialogTitle>
        <DialogDescription className="break-all text-xs">{ket}</DialogDescription>
      </div>
    </div>
  );
}

export function Bagian({ Icon, judul, ket, children }: { Icon: LucideIcon; judul: string; ket: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border">
      <div className="flex items-center gap-3 border-b bg-muted/30 px-4 py-3">
        <div className="rounded-lg bg-primary/10 p-2 text-primary"><Icon className="size-4" /></div>
        <div><p className="text-sm font-semibold">{judul}</p><p className="text-xs text-muted-foreground">{ket}</p></div>
      </div>
      <div className="grid gap-4 p-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function Field({ Icon, label, wajib, lebar, children }: { Icon: LucideIcon; label: string; wajib?: boolean; lebar?: boolean; children: ReactNode }) {
  return (
    <div className={`grid min-w-0 content-start gap-1.5 ${lebar ? "sm:col-span-2" : ""}`}>
      <span className="flex items-center gap-1.5 text-xs font-medium"><Icon className="size-3.5 text-primary" />{label}{wajib && <span className="text-destructive">*</span>}</span>
      {children}
    </div>
  );
}
