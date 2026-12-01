
import type { ColumnDef } from '@tanstack/react-table'

import type { DataTableFeatures } from '@/components/shared/data-table/data-table.config'
import type { PegawaiPenugasanRow } from '../services/penugasan-anggaran.service'

export function getPenugasanAnggaranColumns(): ColumnDef<
  DataTableFeatures,
  PegawaiPenugasanRow
>[] {
  return [
    {
      id: 'no',
      header: 'No',
      cell: ({ row }) => row.index + 1,
      meta: {
        headerClassName: 'w-16',
        cellClassName: 'w-16',
      },
    },
    {
      accessorKey: 'nama',
      header: 'Nama Pegawai',
    },
    {
      accessorKey: 'nipBaru',
      header: 'NIP',
    },
    {
      accessorKey: 'jabatan',
      header: 'Jabatan',
    },
    {
      accessorKey: 'pengelolaNama',
      header: 'Jenis Pengelola',
    },
  ]
}
