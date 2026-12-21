'use client'
import { useEffect, useState } from 'react'
import { Archive, CalendarDays, Download, Forward, LoaderCircle, Pencil, Plus, UserRound } from 'lucide-react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { getSuratArsipUrl, getSuratById } from '../services/surat-disposisi.service'
import type { SuratDetail, SuratListItem } from '../types/surat-disposisi.type'
import { ARSIP_MIME_LABEL, formatFileSize, formatTanggalIso, JENIS_SURAT_LABEL, SIFAT_SURAT_LABEL } from '../utils/surat-disposisi.util'

type SuratDetailDialogProps = {
  open: boolean
  suratId: string | null
  refreshKey: number
  onOpenChange: (open: boolean) => void
  onArsip: (item: SuratListItem) => void
  onEdit: (item: SuratListItem) => void
  onAddDisposisi: (item: SuratListItem) => void
}

export function SuratDetailDialog({ open, suratId, refreshKey, onOpenChange, onArsip, onEdit, onAddDisposisi }: SuratDetailDialogProps) {
  const [detail, setDetail] = useState<SuratDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    if (!open || !suratId) return
    const c = new AbortController()
    async function load() {
      setLoading(true); setError(null)
      try { const res = await getSuratById(suratId!, c.signal); if (!c.signal.aborted) setDetail(res) }
      catch (err) { if (!c.signal.aborted) setError(err instanceof Error ? err.message : 'Gagal memuat detail surat.') }
      finally { if (!c.signal.aborted) setLoading(false) }
    }
    void load()
    return () => c.abort()
  }, [open, suratId, refreshKey])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>Detail Surat</DialogTitle>
          <DialogDescription>{detail ? JENIS_SURAT_LABEL[detail.jenis] : 'Informasi lengkap surat dan riwayat disposisi.'}</DialogDescription>
        </DialogHeader>
        {loading && <div className='flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground'><LoaderCircle className='size-4 animate-spin' /><span>Memuat detail surat...</span></div>}
        {!loading && error && <div className='rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive'>{error}</div>}
        {!loading && !error && detail && (
          <div className='space-y-5'>
            <div className='space-y-3 rounded-xl border bg-muted/30 p-4'>
              <div className='flex flex-wrap items-center gap-2'>
                <Badge variant='outline' className={cn(detail.jenis === 'MASUK' ? 'border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300' : 'border-violet-500/40 bg-violet-500/15 text-violet-700 dark:text-violet-300')}>{JENIS_SURAT_LABEL[detail.jenis]}</Badge>
                <Badge variant='outline' className={cn(detail.sifat === 'PENTING' ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'border-border bg-muted text-muted-foreground')}>{SIFAT_SURAT_LABEL[detail.sifat]}</Badge>
                {detail.status && <Badge variant='outline'>{detail.status}</Badge>}
              </div>
              <div>
                <p className='text-lg font-semibold text-foreground'>{detail.nomor}</p>
                <p className='mt-0.5 text-sm text-muted-foreground'>{detail.perihal}</p>
              </div>
              <dl className='grid grid-cols-1 gap-3 border-t pt-3 text-sm sm:grid-cols-2'>
                <div><dt className='text-xs text-muted-foreground'>{detail.jenis === 'MASUK' ? 'Asal Surat' : 'Tujuan Surat'}</dt><dd className='font-medium text-foreground'>{detail.asalTujuan}</dd></div>
                <div><dt className='text-xs text-muted-foreground'>Tanggal Surat</dt><dd className='font-medium text-foreground'>{formatTanggalIso(detail.tanggal)}</dd></div>
                <div><dt className='text-xs text-muted-foreground'>Pengantaran</dt><dd className='font-medium text-foreground'>{detail.pengantaran || '-'}</dd></div>
                <div><dt className='text-xs text-muted-foreground'>Dicatat Oleh</dt><dd className='font-medium text-foreground'>{detail.pencatat.nama}</dd></div>
              </dl>
              <div className='flex flex-wrap items-center gap-2 border-t pt-3'>
                <Button size='sm' variant='outline' onClick={() => onArsip(detail)} className='cursor-pointer gap-1.5'><Archive className='size-3.5 text-primary' /><span>{detail.fileArsip ? `Arsip (${ARSIP_MIME_LABEL[detail.fileArsip.mimeType] ?? 'File'} · ${formatFileSize(detail.fileArsip.ukuran)})` : 'Unggah Arsip'}</span></Button>
                {detail.fileArsip && <Button size='sm' variant='outline' nativeButton={false} render={<a href={getSuratArsipUrl(detail.id, true)} download={detail.fileArsip.namaFile} />} className='cursor-pointer gap-1.5'><Download className='size-3.5 text-primary' /><span>Unduh</span></Button>}
                <Button size='sm' variant='outline' onClick={() => onEdit(detail)} className='cursor-pointer gap-1.5'><Pencil className='size-3.5 text-primary' /><span>Edit</span></Button>
              </div>
            </div>
            <div className='space-y-2.5'>
              <div className='flex items-center justify-between gap-2'>
                <div className='flex items-center gap-1.5 text-sm font-semibold text-foreground'><Forward className='size-4 text-primary' /><span>Riwayat Disposisi ({detail.disposisi.length})</span></div>
                <Button size='sm' onClick={() => onAddDisposisi(detail)} className='cursor-pointer gap-1.5'><Plus className='size-3.5' /><span>Tambah Disposisi</span></Button>
              </div>
              {detail.disposisi.length === 0 ? (
                <div className='rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground'>Belum ada catatan disposisi untuk surat ini.</div>
              ) : (
                <div className='space-y-2'>
                  {detail.disposisi.map((d) => (
                    <div key={d.id} className='space-y-1 rounded-lg border bg-card p-3 text-sm'>
                      <div className='flex flex-wrap items-center justify-between gap-2'>
                        <div className='flex items-center gap-1.5 font-medium text-foreground'><UserRound className='size-3.5 text-primary' /><span>{d.kepada.nama}</span>{d.kepada.jabatan && <span className='text-xs font-normal text-muted-foreground'>· {d.kepada.jabatan}</span>}</div>
                        <span className='flex items-center gap-1 text-xs text-muted-foreground'><CalendarDays className='size-3' />{formatTanggalIso(d.tanggal)}</span>
                      </div>
                      <p className='text-foreground'>{d.instruksi}</p>
                      <p className='text-[11px] text-muted-foreground'>Dicatat oleh {d.pencatat.nama}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
