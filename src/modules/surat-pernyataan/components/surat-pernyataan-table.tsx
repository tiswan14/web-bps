'use client'

import { DataTable } from '@/components/shared/data-table/data-table'

import type { SuratPernyataanListItem } from '../types/surat-pernyataan.type'
import { getSuratPernyataanColumns } from './surat-pernyataan-columns'

type SuratPernyataanTableProps = {
  data: SuratPernyataanListItem[]
  loading: boolean
  page: number
  limit: number
  total: number
  totalPages: number
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
  onEdit: (item: SuratPernyataanListItem) => void
  onArsip: (item: SuratPernyataanListItem) => void
  onDownload: (item: SuratPernyataanListItem) => void
  onDelete: (item: SuratPernyataanListItem) => void
}

export function SuratPernyataanTable({
  data,
  loading,
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
  onEdit,
  onArsip,
  onDownload,
  onDelete,
}: SuratPernyataanTableProps) {
  const columns = getSuratPernyataanColumns({
    page,
    limit,
    onEdit,
    onArsip,
    onDownload,
    onDelete,
  })

  return (
    <DataTable
      columns={columns}
      data={data}
      loading={loading}
      emptyMessage='Belum ada surat pernyataan'
      loadingMessage='Memuat data surat pernyataan...'
      page={page}
      limit={limit}
      total={total}
      totalPages={totalPages}
      onPageChange={onPageChange}
      onLimitChange={onLimitChange}
    />
  )
}
