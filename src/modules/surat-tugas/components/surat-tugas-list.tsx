'use client'

import { useEffect, useState } from 'react'
import { Archive, Download, Eye, FileEdit, FileText, Inbox, Loader2, Mail, MoreHorizontal, Pencil, Plus, RefreshCw, Search, Trash2, Upload } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatusBadge } from '@/modules/surat-undangan/components/surat-undangan-badges'

import { getSuratTugasList, type StatusSuratTugas, type SuratTugasListItem } from '../services/surat-tugas.service'

type Aksi = (item: SuratTugasListItem) => void
type Filter = StatusSuratTugas | 'SEMUA'

type Props = {
  data: SuratTugasListItem[]
  loading: boolean
  status: Filter
  page: number
  limit: number
  totalPages: number
  onSearch: (value: string) => void
  onStatus: (value: Filter) => void
  onPage: (page: number) => void
  onRefresh: () => void
  onCreate: () => void
  onDetail: Aksi
  onDownload: Aksi
  onArsip: Aksi
  onEdit: Aksi
  onDelete: Aksi
}

const tanggal = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const pil = 'h-7 w-auto cursor-pointer gap-1 rounded-full px-2 text-xs'
const menu = 'cursor-pointer gap-3 px-3 py-2 text-sm'

export function SuratTugasList(p: Props) {
  const [cari, setCari] = useState('')
  const [jumlah, setJumlah] = useState([0, 0, 0])

  useEffect(() => {
    let aktif = true
    Promise.all((['SEMUA', 'DRAFT', 'DIARSIPKAN'] as const).map((status) => getSuratTugasList({ status, limit: 1 })))
      .then((hasil) => { if (aktif) setJumlah(hasil.map((h) => h.pagination.total)) })
      .catch(() => {})
    return () => { aktif = false }
  }, [p.data])

  const ringkasan = [
    { label: 'Total Surat', nilai: jumlah[0], Icon: Mail },
    { label: 'Draft', nilai: jumlah[1], Icon: FileEdit },
    { label: 'Diarsipkan', nilai: jumlah[2], Icon: Archive },
  ]

  return (
    <>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex items-center gap-3'>
          <div className='rounded-lg bg-primary/10 p-2 text-primary'><FileText className='h-4 w-4' /></div>
          <div>
            <h1 className='text-lg font-semibold'>Surat Tugas</h1>
            <p className='text-sm text-muted-foreground'>Kelola surat tugas dan daftar peserta penugasan.</p>
          </div>
        </div>
        <Button onClick={p.onCreate}><Plus className='h-4 w-4' /> Tambah Surat</Button>
      </div>

      <div className='grid gap-4 sm:grid-cols-3'>
        {ringkasan.map(({ label, nilai, Icon }) => (
          <Card key={label} className='py-4'>
            <CardContent className='flex items-center justify-between px-5'>
              <div>
                <p className='text-sm text-muted-foreground'>{label}</p>
                <p className='text-2xl font-semibold'>{nilai}</p>
              </div>
              <Icon className='h-5 w-5 text-primary/60' />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className='grid gap-4'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Tabs value={p.status} onValueChange={(v) => p.onStatus(v as Filter)}>
              <TabsList>
                <TabsTrigger className='px-4 text-sm' value='SEMUA'><Mail className='h-4 w-4' /> Semua</TabsTrigger>
                <TabsTrigger className='px-4 text-sm' value='DRAFT'><FileEdit className='h-4 w-4' /> Draft</TabsTrigger>
                <TabsTrigger className='px-4 text-sm' value='DIARSIPKAN'><Archive className='h-4 w-4' /> Diarsipkan</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className='flex w-full gap-2 sm:w-auto'>
              <InputGroup className='w-full sm:w-72'>
                <InputGroupAddon><Search className='h-4 w-4' /></InputGroupAddon>
                <InputGroupInput placeholder='Cari nomor, tujuan, lokasi...' value={cari} onChange={(e) => { setCari(e.target.value); p.onSearch(e.target.value) }} />
              </InputGroup>
              <Button variant='outline' size='icon' aria-label='Muat ulang' onClick={p.onRefresh}><RefreshCw className='h-4 w-4' /></Button>
            </div>
          </div>

          <div className='overflow-x-auto rounded-md border'>
            <Table>
              <TableHeader className='[&_th]:h-8 [&_th]:text-xs'>
                <TableRow>
                  {['No', 'Nomor Surat', 'Tanggal', 'Tujuan', 'Pelaksanaan', 'Lokasi', 'Peserta', 'Status', 'Arsip', 'Dokumen', 'Aksi'].map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {p.data.map((s, i) => (
                  <TableRow key={s.id}>
                    <TableCell>{(p.page - 1) * p.limit + i + 1}</TableCell>
                    <TableCell className='min-w-32 whitespace-normal break-all font-mono text-xs'>{s.nomorSurat}</TableCell>
                    <TableCell className='min-w-24 whitespace-normal'>{tanggal(s.tanggalSurat)}</TableCell>
                    <TableCell className='max-w-60 truncate'>{s.tujuan}</TableCell>
                    <TableCell className='min-w-24 whitespace-normal'>{tanggal(s.tanggalPelaksanaan)}</TableCell>
                    <TableCell className='max-w-40 truncate'>{s.lokasiPelaksanaan || '-'}</TableCell>
                    <TableCell>{s._count.peserta} orang</TableCell>
                    <TableCell><StatusBadge status={s.status} /></TableCell>
                    <TableCell>
                      {s.status === 'DIARSIPKAN' ? (
                        <Button variant='outline' size='sm' className={`${pil} border-red-500/30 bg-red-500/10 text-red-600 hover:bg-red-500/20 hover:text-red-700`} onClick={() => p.onArsip(s)}>
                          <FileText className='size-3' /> Lihat Arsip
                        </Button>
                      ) : (
                        <Button variant='outline' size='sm' className={`${pil} border-dashed border-primary/50`} onClick={() => p.onArsip(s)}>
                          <Upload className='size-3' /> Unggah
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button variant='outline' size='sm' className={`${pil} border-blue-500/30 bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 hover:text-blue-700`} onClick={() => p.onDownload(s)}>
                        <Download className='size-3' /> Word
                      </Button>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant='ghost' size='icon' className='cursor-pointer' aria-label='Aksi' />}>
                          <MoreHorizontal className='h-4 w-4' />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end' className='flex min-w-48 flex-col gap-0.5 p-1.5'>
                          <DropdownMenuItem className={menu} onClick={() => p.onDetail(s)}><Eye className='h-4 w-4' /> Lihat detail</DropdownMenuItem>
                          {s.status === 'DRAFT' && (
                            <>
                              <DropdownMenuItem className={menu} onClick={() => p.onEdit(s)}><Pencil className='h-4 w-4' /> Edit</DropdownMenuItem>
                              <DropdownMenuItem className={menu} onClick={() => p.onDelete(s)}><Trash2 className='h-4 w-4' /> Hapus surat</DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {p.data.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={11} className='h-40 text-center text-muted-foreground'>
                      {p.loading ? <Loader2 className='mx-auto mb-2 h-8 w-8 animate-spin' /> : <Inbox className='mx-auto mb-2 h-8 w-8' />}
                      {p.loading ? 'Memuat...' : cari ? 'Surat tidak ditemukan.' : 'Belum ada surat.'}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {p.totalPages > 1 && (
            <div className='flex items-center justify-end gap-3 text-sm'>
              <Button variant='outline' size='sm' disabled={p.loading || p.page <= 1} onClick={() => p.onPage(p.page - 1)}>Sebelumnya</Button>
              <span>Halaman {p.page} dari {p.totalPages}</span>
              <Button variant='outline' size='sm' disabled={p.loading || p.page >= p.totalPages} onClick={() => p.onPage(p.page + 1)}>Berikutnya</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}
