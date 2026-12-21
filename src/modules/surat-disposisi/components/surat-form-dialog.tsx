'use client'
import { useRef, useState, type FormEvent } from 'react'
import { LoaderCircle, Paperclip, X } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createSurat, updateSurat, uploadSuratArsipFile } from '../services/surat-disposisi.service'
import type { JenisSurat, SifatSurat, SuratListItem } from '../types/surat-disposisi.type'
import { formatFileSize, getTodayIso, PENGANTARAN_OPTIONS, STATUS_SURAT_OPTIONS, SURAT_ARSIP_ACCEPT_ATTR, SURAT_ARSIP_ACCEPTED_TYPES, SURAT_ARSIP_MAX_SIZE } from '../utils/surat-disposisi.util'

type SuratFormDialogProps = {
  open: boolean
  mode: 'create' | 'edit'
  defaultJenis: JenisSurat
  item: SuratListItem | null
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

type SuratFormBodyProps = {
  mode: 'create' | 'edit'
  defaultJenis: JenisSurat
  item: SuratListItem | null
  saving: boolean
  setSaving: (v: boolean) => void
  onDone: () => void
  onCancel: () => void
}

function SuratFormBody({ mode, defaultJenis, item, saving, setSaving, onDone, onCancel }: SuratFormBodyProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [jenis, setJenis] = useState<JenisSurat>(item?.jenis ?? defaultJenis)
  const [nomor, setNomor] = useState(item?.nomor ?? '')
  const [tanggal, setTanggal] = useState(item?.tanggal ?? getTodayIso())
  const [asalTujuan, setAsalTujuan] = useState(item?.asalTujuan ?? '')
  const [perihal, setPerihal] = useState(item?.perihal ?? '')
  const [sifat, setSifat] = useState<SifatSurat>(item?.sifat ?? 'BIASA')
  const [pengantaran, setPengantaran] = useState(item?.pengantaran ?? '')
  const [status, setStatus] = useState(item?.status ?? '')
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  function handlePickFile(picked: File | undefined) {
    if (!picked) return
    setError(null)
    if (!(SURAT_ARSIP_ACCEPTED_TYPES as readonly string[]).includes(picked.type)) { setError('Format file didukung: PDF, DOC, DOCX, JPG, atau PNG.'); return }
    if (picked.size <= 0) { setError('File kosong tidak dapat diunggah.'); return }
    if (picked.size > SURAT_ARSIP_MAX_SIZE) { setError('Ukuran file arsip maksimal 10 MB.'); return }
    setFile(picked)
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    if (!nomor.trim()) { setError('Nomor surat wajib diisi.'); return }
    if (!tanggal) { setError('Tanggal surat wajib diisi.'); return }
    if (!asalTujuan.trim()) { setError(jenis === 'MASUK' ? 'Asal surat wajib diisi.' : 'Tujuan surat wajib diisi.'); return }
    if (!perihal.trim()) { setError('Perihal surat wajib diisi.'); return }
    const payload = { jenis, nomor: nomor.trim(), tanggal, asalTujuan: asalTujuan.trim(), perihal: perihal.trim(), sifat, pengantaran: pengantaran.trim() || null, status: status.trim() || null }
    setSaving(true)
    try {
      if (mode === 'edit' && item) {
        await updateSurat(item.id, payload)
        toast.success('Data surat berhasil diperbarui.')
      } else {
        const created = await createSurat(payload)
        if (file) {
          try {
            await uploadSuratArsipFile(created.id, file)
            toast.success('Surat dan file arsip berhasil disimpan.')
          } catch (uploadErr) {
            toast.warning(uploadErr instanceof Error ? `Surat tersimpan, tetapi arsip gagal diunggah: ${uploadErr.message}` : 'Surat tersimpan, tetapi arsip gagal diunggah.')
          }
        } else {
          toast.success('Surat berhasil dicatat.')
        }
      }
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data surat.')
    } finally { setSaving(false) }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className='space-y-4'>
      {error && <div className='rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive'>{error}</div>}
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <div className='space-y-1.5'>
          <Label>Jenis Surat</Label>
          <div className='grid grid-cols-2 gap-1 rounded-lg bg-muted p-1'>
            {(['MASUK', 'KELUAR'] as const).map((opt) => (
              <button key={opt} type='button' disabled={saving} onClick={() => setJenis(opt)} className={cn('cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors', jenis === opt ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}>{opt === 'MASUK' ? 'Masuk' : 'Keluar'}</button>
            ))}
          </div>
        </div>
        <div className='space-y-1.5'>
          <Label>Sifat Surat</Label>
          <div className='grid grid-cols-2 gap-1 rounded-lg bg-muted p-1'>
            {(['BIASA', 'PENTING'] as const).map((opt) => (
              <button key={opt} type='button' disabled={saving} onClick={() => setSifat(opt)} className={cn('cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors', sifat === opt ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}>{opt === 'BIASA' ? 'Biasa' : 'Penting'}</button>
            ))}
          </div>
        </div>
      </div>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <div className='space-y-1.5'>
          <Label htmlFor='surat-nomor'>Nomor Surat</Label>
          <Input id='surat-nomor' value={nomor} onChange={(e) => setNomor(e.target.value)} maxLength={150} placeholder='Contoh: B-123/32180/VS.100/2026' disabled={saving} required />
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='surat-tanggal'>Tanggal Surat</Label>
          <Input id='surat-tanggal' type='date' value={tanggal} onChange={(e) => setTanggal(e.target.value)} disabled={saving} required />
        </div>
      </div>
      <div className='space-y-1.5'>
        <Label htmlFor='surat-asal-tujuan'>{jenis === 'MASUK' ? 'Asal Surat' : 'Tujuan Surat'}</Label>
        <Input id='surat-asal-tujuan' value={asalTujuan} onChange={(e) => setAsalTujuan(e.target.value)} maxLength={255} placeholder={jenis === 'MASUK' ? 'Instansi atau pengirim surat' : 'Instansi atau penerima surat'} disabled={saving} required />
      </div>
      <div className='space-y-1.5'>
        <Label htmlFor='surat-perihal'>Perihal</Label>
        <Textarea id='surat-perihal' value={perihal} onChange={(e) => setPerihal(e.target.value)} rows={3} placeholder='Ringkasan isi atau perihal surat' disabled={saving} required />
      </div>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <div className='space-y-1.5'>
          <Label htmlFor='surat-pengantaran'>Pengantaran (Opsional)</Label>
          <Input id='surat-pengantaran' list='surat-pengantaran-opts' value={pengantaran} onChange={(e) => setPengantaran(e.target.value)} maxLength={100} placeholder='Pilih atau ketik...' disabled={saving} />
          <datalist id='surat-pengantaran-opts'>{PENGANTARAN_OPTIONS.map((o) => <option key={o} value={o} />)}</datalist>
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='surat-status'>Status (Opsional)</Label>
          <Input id='surat-status' list='surat-status-opts' value={status} onChange={(e) => setStatus(e.target.value)} maxLength={50} placeholder='Pilih atau ketik...' disabled={saving} />
          <datalist id='surat-status-opts'>{STATUS_SURAT_OPTIONS.map((o) => <option key={o} value={o} />)}</datalist>
        </div>
      </div>
      {mode === 'create' && (
        <div className='space-y-1.5'>
          <Label>Lampiran Arsip (Opsional)</Label>
          <input ref={fileRef} type='file' accept={SURAT_ARSIP_ACCEPT_ATTR} className='hidden' onChange={(e) => { handlePickFile(e.target.files?.[0]); e.target.value = '' }} />
          {file ? (
            <div className='flex items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-sm'>
              <div className='flex min-w-0 items-center gap-2'><Paperclip className='size-4 shrink-0 text-primary' /><span className='truncate font-medium'>{file.name}</span><span className='shrink-0 text-xs text-muted-foreground'>{formatFileSize(file.size)}</span></div>
              <Button type='button' variant='ghost' size='icon-sm' disabled={saving} onClick={() => setFile(null)} aria-label='Hapus lampiran' className='cursor-pointer'><X className='size-4' /></Button>
            </div>
          ) : (
            <Button type='button' variant='outline' disabled={saving} onClick={() => fileRef.current?.click()} className='w-full cursor-pointer justify-start gap-2 border-dashed text-muted-foreground'><Paperclip className='size-4 text-primary' /><span>Pilih PDF, DOC, DOCX, JPG, atau PNG (maks 10 MB)</span></Button>
          )}
        </div>
      )}
      <div className='flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end'>
        <Button type='button' variant='outline' disabled={saving} onClick={onCancel} className='cursor-pointer'>Batal</Button>
        <Button type='submit' disabled={saving} className='cursor-pointer gap-2'>
          {saving && <LoaderCircle className='size-4 animate-spin' />}
          <span>{saving ? 'Menyimpan...' : mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Surat'}</span>
        </Button>
      </div>
    </form>
  )
}

export function SuratFormDialog({ open, mode, defaultJenis, item, onOpenChange, onSuccess }: SuratFormDialogProps) {
  const [saving, setSaving] = useState(false)
  const formKey = `${mode}-${item?.id ?? defaultJenis}`
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!saving) onOpenChange(next) }}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-xl'>
        <DialogHeader>
          <DialogTitle>{mode === 'edit' ? 'Edit Data Surat' : defaultJenis === 'MASUK' ? 'Catat Surat Masuk' : 'Catat Surat Keluar'}</DialogTitle>
          <DialogDescription>{mode === 'edit' ? 'Perbarui metadata surat. File arsip dapat dikelola melalui menu Arsip.' : 'Isi informasi surat dan opsional lampirkan berkas arsip.'}</DialogDescription>
        </DialogHeader>
        {open && <SuratFormBody key={formKey} mode={mode} defaultJenis={defaultJenis} item={item} saving={saving} setSaving={setSaving} onDone={() => { onSuccess(); onOpenChange(false) }} onCancel={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}
