
'use client'

import { DataTable } from '@/components/shared/data-table/data-table'

import type { SuratTugasListItem } from '../services/surat-tugas.service'
import { getSuratTugasColumns } from './surat-tugas-columns'

type SuratTugasTableProps = {
  data: SuratTugasListItem[]
  loading: boolean
  page: number
  limit: number
  total: number
  totalPages: number
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
  onDetail: (item: SuratTugasListItem) => void
  onDownload: (item: SuratTugasListItem) => void
  onGoogleDocs: (item: SuratTugasListItem) => void
  onPrint: (item: SuratTugasListItem) => void
  onEdit: (item: SuratTugasListItem) => void
  onDelete: (item: SuratTugasListItem) => void
}

export function SuratTugasTable({
  data,
  loading,
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
  onDetail,
  onDownload,
  onGoogleDocs,
  onPrint,
  onEdit,
  onDelete,
}: SuratTugasTableProps) {
  const columns = getSuratTugasColumns({
    page,
    limit,
    onDetail,
    onDownload,
    onGoogleDocs,
    onPrint,
    onEdit,
    onDelete,
  })

  return (
    <DataTable
      columns={columns}
      data={data}
      loading={loading}
      emptyMessage='Belum ada surat tugas'
      loadingMessage='Memuat data surat tugas...'
      page={page}
      limit={limit}
      total={total}
      totalPages={totalPages}
      onPageChange={onPageChange}
      onLimitChange={onLimitChange}
    />
  )
}
