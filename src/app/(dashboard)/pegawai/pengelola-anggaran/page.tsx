'use client'

import { useMemo, useState } from 'react'
import { Plus, Search, Wallet } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PageContainer } from '@/components/shared/page-container'
import { PageHeader } from '@/components/shared/page-header'
import { PageToolbar } from '@/components/shared/page-toolbar'

import { PenugasanAnggaranTable } from '@/modules/penugasan-anggaran/components/penugasan-anggaran-table'
import { PengelolaAnggaranCrudDialog } from '@/modules/penugasan-anggaran/components/pengelola-anggaran-crud-dialog'
import { PengelolaAnggaranAssignDialog } from '@/modules/pengelola-anggaran/components/pengelola-anggaran-assign-dialog'

import { usePengelolaAnggaran } from '@/modules/pengelola-anggaran/hooks/use-pengelola-anggaran'

import type { PengelolaAnggaran } from '@/modules/pengelola-anggaran/types/pengelola-anggaran.type'

export default function Page() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const [crudOpen, setCrudOpen] = useState(false)
  const [assignOpen, setAssignOpen] = useState(false)
  const [selectedPengelola, setSelectedPengelola] =
    useState<PengelolaAnggaran | null>(null)

  const {
    pengelolaAnggaran,
    loading,
    error,
    refresh,
  } = usePengelolaAnggaran()

  const filteredPegawai = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    return pengelolaAnggaran
      .flatMap((item) =>
        item.pegawai.map((pegawai) => ({
          ...pegawai,
          pengelolaId: item.id,
          pengelolaNama: item.nama,
          pengelolaKode: item.kode,
        })),
      )
      .filter((pegawai) => {
        if (!keyword) return true

        return [
          pegawai.nama,
          pegawai.nipBaru,
          pegawai.jabatan,
          pegawai.golongan,
          pegawai.pengelolaNama,
          pegawai.pengelolaKode,
        ].some((value) =>
          value?.toLowerCase().includes(keyword),
        )
      })
  }, [pengelolaAnggaran, search])

  const total = filteredPegawai.length
  const totalPages = Math.ceil(total / limit)

  const paginatedPegawai = useMemo(() => {
    const start = (page - 1) * limit

    return filteredPegawai.slice(start, start + limit)
  }, [filteredPegawai, page, limit])

  const handleSelectPengelola = (item: {
    id: string
    kode: string
    nama: string
  }) => {
    const selected = pengelolaAnggaran.find(
      (pengelola) => pengelola.id === item.id,
    )

    if (!selected) return

    setSelectedPengelola({
      id: selected.id,
      kode: selected.kode,
      nama: selected.nama,
      pegawai: selected.pegawai.map((pegawai) => ({
        id: pegawai.id,
        nama: pegawai.nama,
        nipBaru: pegawai.nipBaru,
        jabatan: pegawai.jabatan,
      })),
    })

    setAssignOpen(true)
  }

  const handleAssignSuccess = () => {
    refresh()
  }

  return (
    <PageContainer>
      <PageHeader
        title='Penugasan Anggaran'
        description='Kelola penugasan pejabat pengelola anggaran'
      />

      <PageToolbar
        search={
          <div className='relative w-full sm:max-w-sm'>
            <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />

            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder='Cari nama, NIP, atau jabatan...'
              className='pl-9'
            />
          </div>
        }
        actions={
          <Button onClick={() => setCrudOpen(true)}>
            <Plus className='size-4' />
            Tambah Penugasan
          </Button>
        }
      />

      {error ? (
        <p className='text-sm text-destructive'>{error}</p>
      ) : (
        <>
          <div className='flex items-center gap-2 text-sm text-muted-foreground'>
            <Wallet className='size-4' />
            Menampilkan {total} pegawai ditugaskan
          </div>

          <PenugasanAnggaranTable
            data={paginatedPegawai}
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
          />
        </>
      )}

      <PengelolaAnggaranCrudDialog
        open={crudOpen}
        onOpenChange={setCrudOpen}
        data={pengelolaAnggaran}
        onSuccess={refresh}
        onSelect={handleSelectPengelola}
      />

      <PengelolaAnggaranAssignDialog
        pengelola={selectedPengelola}
        open={assignOpen}
        onOpenChange={setAssignOpen}
        onSuccess={handleAssignSuccess}
      />
    </PageContainer>
  )
}
