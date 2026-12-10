'use client'

import { useMemo } from 'react'

import { DataTable } from '@/components/shared/data-table/data-table'

import type { DaftarPengeluaranRiilListItem } from '../types/daftar-pengeluaran-riil.type'
import { getDaftarPengeluaranRiilColumns } from './daftar-pengeluaran-riil-columns'

type DaftarPengeluaranRiilTableProps = {
  data: DaftarPengeluaranRiilListItem[]
  loading: boolean
  page: number
  limit: number
  total: number
  totalPages: number
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
  onEdit: (item: DaftarPengeluaranRiilListItem) => void
  onDownload: (item: DaftarPengeluaranRiilListItem) => void
  onArsip: (item: DaftarPengeluaranRiilListItem) => void
  onDelete: (item: DaftarPengeluaranRiilListItem) => void
}

export function DaftarPengeluaranRiilTable({
  data,
  loading,
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
  onEdit,
  onDownload,
  onArsip,
  onDelete,
}: DaftarPengeluaranRiilTableProps) {
  const columns = useMemo(
    () =>
      getDaftarPengeluaranRiilColumns({
        page,
        limit,
        onEdit,
        onDownload,
        onArsip,
        onDelete,
      }),
    [page, limit, onEdit, onDownload, onArsip, onDelete],
  )

  return (
    <DataTable
      columns={columns}
      data={data}
      loading={loading}
      emptyMessage='Belum ada daftar pengeluaran riil'
      loadingMessage='Memuat data daftar pengeluaran riil...'
      page={page}
      limit={limit}
      total={total}
      totalPages={totalPages}
      onPageChange={onPageChange}
      onLimitChange={onLimitChange}
    />
  )
}
