
'use client'

import { useMemo, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { Pencil, Search, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DataTable } from '@/components/shared/data-table/data-table'
import type { DataTableFeatures } from '@/components/shared/data-table/data-table.config'

import type { Mitra } from '@/modules/mitra/services/mitra.service'

interface MitraTableProps {
  data: Mitra[]
  loading?: boolean
  onEdit: (mitra: Mitra) => void
  onDelete: (mitra: Mitra) => void
}

export function MitraTable({
  data,
  loading = false,
  onEdit,
  onDelete,
}: MitraTableProps) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    if (!keyword) return data

    return data.filter((mitra) =>
      [
        mitra.nik,
        mitra.nama,
        mitra.pekerjaan,
        mitra.kecamatan,
        mitra.noHp,
        mitra.bank,
        mitra.rekening,
      ].some((value) => value?.toLowerCase().includes(keyword)),
    )
  }, [data, search])

  const total = filteredData.length
  const totalPages = Math.ceil(total / limit)

  const paginatedData = useMemo(() => {
    const start = (page - 1) * limit

    return filteredData.slice(start, start + limit)
  }, [filteredData, page, limit])

  const columns: ColumnDef<DataTableFeatures, Mitra>[] = [
    {
      id: 'no',
      header: 'No.',
      cell: ({ row }) => (page - 1) * limit + row.index + 1,
      meta: {
        headerClassName: 'w-16',
        cellClassName: 'w-16',
      },
    },
    {
      accessorKey: 'nik',
      header: 'NIK',
      cell: ({ row }) => (
        <span className='font-mono text-xs'>
          {row.original.nik}
        </span>
      ),
    },
    {
      accessorKey: 'nama',
      header: 'Nama',
      cell: ({ row }) => (
        <span className='font-medium'>
          {row.original.nama}
        </span>
      ),
    },
    {
      accessorKey: 'pekerjaan',
      header: 'Pekerjaan',
      cell: ({ row }) => row.original.pekerjaan || '-',
    },
    {
      accessorKey: 'kecamatan',
      header: 'Kecamatan',
    },
    {
      accessorKey: 'noHp',
      header: 'No. HP',
      cell: ({ row }) => row.original.noHp || '-',
    },
    {
      accessorKey: 'bank',
      header: 'Bank',
      cell: ({ row }) => row.original.bank || '-',
    },
    {
      accessorKey: 'rekening',
      header: 'No. Rekening',
      cell: ({ row }) => (
        <span className='font-mono text-xs'>
          {row.original.rekening || '-'}
        </span>
      ),
    },
    {
      id: 'aksi',
      header: 'Aksi',
      cell: ({ row }) => {
        const mitra = row.original

        return (
          <div className='flex justify-end gap-1'>
            <Button
              type='button'
              variant='ghost'
              size='icon'
              aria-label={`Edit ${mitra.nama}`}
              onClick={() => onEdit(mitra)}
            >
              <Pencil className='size-4' />
            </Button>

            <Button
              type='button'
              variant='ghost'
              size='icon'
              aria-label={`Hapus ${mitra.nama}`}
              className='text-destructive hover:text-destructive'
              onClick={() => onDelete(mitra)}
            >
              <Trash2 className='size-4' />
            </Button>
          </div>
        )
      },
      meta: {
        headerClassName: 'text-right',
        cellClassName: 'text-right',
      },
    },
  ]

  return (
    <div className='space-y-4'>
      <div className='relative w-full sm:max-w-sm'>
        <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />

        <Input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
          placeholder='Cari nama, NIK, atau kecamatan...'
          className='pl-9'
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedData}
        loading={loading}
        page={page}
        limit={limit}
        total={total}
        totalPages={totalPages}
        onPageChange={setPage}
        onLimitChange={(value) => {
          setLimit(value)
          setPage(1)
        }}
        emptyMessage={
          search
            ? 'Data mitra tidak ditemukan'
            : 'Belum ada data mitra'
        }
      />
    </div>
  )
}
