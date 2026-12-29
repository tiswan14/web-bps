import { TableCell, TableRow } from "@/components/ui/table";

export function TableSkeleton({ lebar, baris = 5 }: { lebar: string[]; baris?: number }) {
  return Array.from({ length: baris }, (_, i) => (
    <TableRow key={`memuat-${i}`}>
      {lebar.map((w, kolom) => (
        <TableCell key={kolom}><div className={`h-5 animate-pulse rounded bg-muted ${w}`} /></TableCell>
      ))}
    </TableRow>
  ));
}
