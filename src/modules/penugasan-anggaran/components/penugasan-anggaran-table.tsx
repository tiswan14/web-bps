import { DataTable } from '@/components/shared/data-table/data-table'

import type { PegawaiPenugasanRow } from '../services/penugasan-anggaran.service'
import { getPenugasanAnggaranColumns } from './penugasan-anggaran-columns'

type PenugasanAnggaranTableProps = {
  data: PegawaiPenugasanRow[]
  loading?: boolean
  page: number
  limit: number
  total: number
  totalPages: number
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
}

export function PenugasanAnggaranTable({
  data,
  loading = false,
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
}: PenugasanAnggaranTableProps) {
  return (
    <DataTable
      columns={getPenugasanAnggaranColumns()}
      data={data}
      loading={loading}
      page={page}
      limit={limit}
      total={total}
      totalPages={totalPages}
      onPageChange={onPageChange}
      onLimitChange={onLimitChange}
      emptyMessage='Belum ada pegawai yang ditugaskan'
    />
  )
}