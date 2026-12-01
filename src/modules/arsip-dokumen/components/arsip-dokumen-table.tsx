'use client'

import { DataTable } from '@/components/shared/data-table/data-table'

import type { ArsipDokumenListItem } from '../services/arsip-dokumen.service'
import { getArsipDokumenColumns } from './arsip-dokumen-columns'

type ArsipDokumenTableProps = {
  data: ArsipDokumenListItem[]
  loading: boolean
  page: number
  limit: number
  total: number
  totalPages: number
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
  onDetail: (item: ArsipDokumenListItem) => void
  onEdit: (item: ArsipDokumenListItem) => void
  onView: (item: ArsipDokumenListItem) => void
  onDownload: (item: ArsipDokumenListItem) => void
  onDelete: (item: ArsipDokumenListItem) => void
}

export function ArsipDokumenTable({
  data,
  loading,
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
  onDetail,
  onEdit,
  onView,
  onDownload,
  onDelete,
}: ArsipDokumenTableProps) {
  const columns = getArsipDokumenColumns({
    onDetail,
    onEdit,
    onView,
    onDownload,
    onDelete,
    page,
    limit,
  })

  return (
    <DataTable
      columns={columns}
      data={data}
      loading={loading}
      page={page}
      limit={limit}
      total={total}
      totalPages={totalPages}
      onPageChange={onPageChange}
      onLimitChange={onLimitChange}
      emptyMessage='Belum ada dokumen arsip yang tersimpan.'
    />
  )
}
