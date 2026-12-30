'use client'
import { useRef, useState, type FormEvent } from 'react'
import { Building2, CalendarDays, FileText, Hash, Inbox, LoaderCircle, Lock, Paperclip, PencilLine, Save, Send, ShieldAlert, ShieldCheck, Truck, Activity, UploadCloud, X, type LucideIcon } from 'lucide-react'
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

const SIFAT_OPTIONS = [
  { value: 'BIASA', label: 'Biasa', icon: ShieldCheck, active: 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
  { value: 'TERBATAS', label: 'Terbatas', icon: ShieldAlert, active: 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300' },
  { value: 'RAHASIA', label: 'Rahasia', icon: Lock, active: 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300' },
] as const

function FieldLabel({ htmlFor, icon: Icon, text }: { htmlFor?: string; icon: LucideIcon; text: string }) {
  return <Label htmlFor={htmlFor} className='flex items-center gap-1.5'><Icon className='size-3.5 text-primary' />{text}</Label>
}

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
  const jenis: JenisSurat = item?.jenis ?? defaultJenis
  const [nomor, setNomor] = useState(item?.nomor ?? '')
  const [tanggal, setTanggal] = useState(item?.tanggal ?? getTodayIso())
  const [asalTujuan, setAsalTujuan] = useState(item?.asalTujuan ?? '')
  const [perihal, setPerihal] = useState(item?.perihal ?? '')
  const [sifat, setSifat] = useState<string>(item?.sifat ?? 'BIASA')
  const [pengantaran, setPengantaran] = useState(item?.pengantaran ?? '')
  const [status, setStatus] = useState(item?.status ?? '')
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  function handlePickFile(picked: File | undefined) {
    if (!picked) return
    setError(null)
    if (!(SURAT_ARSIP_ACCEPTED_TYPES as readonly string[]).includes(picked.type)) { setError('Format file didukung: PDF, DOC, DOCX, JPG, atau PNG.'); return }
    if (picked.size <= 0) { setError('File kosong tidak dapat diunggah.'); return }
    if (picked.size > SURAT_ARSIP_MAX_SIZE) { setError('Ukuran file arsip maksimal 4 MB.'); return }
    setFile(picked)
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    if (!nomor.trim()) { setError('Nomor surat wajib diisi.'); return }
    if (!tanggal) { setError('Tanggal surat wajib diisi.'); return }
    if (!asalTujuan.trim()) { setError(jenis === 'MASUK' ? 'Asal surat wajib diisi.' : 'Tujuan surat wajib diisi.'); return }
    if (!perihal.trim()) { setError('Perihal surat wajib diisi.'); return }
    if (!SIFAT_OPTIONS.some((o) => o.value === sifat)) { setError('Pilih sifat surat.'); return }
    const payload = { jenis, nomor: nomor.trim(), tanggal, asalTujuan: asalTujuan.trim(), perihal: perihal.trim(), sifat: sifat as SifatSurat, pengantaran: pengantaran.trim() || null, status: status.trim() || null }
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
    <form onSubmit={(e) => void handleSubmit(e)} className='space-y-5'>
      {error && <div role='alert' className='flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive'><ShieldAlert className='size-4 shrink-0' />{error}</div>}
      <div className='space-y-2'>
        <FieldLabel icon={ShieldCheck} text='Sifat Surat' />
        <div className='grid grid-cols-3 gap-2'>
          {SIFAT_OPTIONS.map((o) => (
            <button key={o.value} type='button' disabled={saving} aria-pressed={sifat === o.value} onClick={() => setSifat(o.value)} className={cn('flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-medium transition-colors', sifat === o.value ? o.active : 'text-muted-foreground hover:bg-muted/50')}>
              <o.icon className='size-5' />{o.label}
            </button>
          ))}
        </div>
      </div>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <div className='space-y-1.5'>
          <FieldLabel htmlFor='surat-nomor' icon={Hash} text='Nomor Surat' />
          <Input id='surat-nomor' value={nomor} onChange={(e) => setNomor(e.target.value)} maxLength={150} placeholder='B-123/32180/VS.100/2026' disabled={saving} required />
        </div>
        <div className='space-y-1.5'>
          <FieldLabel htmlFor='surat-tanggal' icon={CalendarDays} text='Tanggal Surat' />
          <Input id='surat-tanggal' type='date' value={tanggal} onChange={(e) => setTanggal(e.target.value)} disabled={saving} required />
        </div>
      </div>
      <div className='space-y-1.5'>
        <FieldLabel htmlFor='surat-asal-tujuan' icon={Building2} text={jenis === 'MASUK' ? 'Asal Surat' : 'Tujuan Surat'} />
        <Input id='surat-asal-tujuan' value={asalTujuan} onChange={(e) => setAsalTujuan(e.target.value)} maxLength={255} placeholder={jenis === 'MASUK' ? 'Instansi atau pengirim surat' : 'Instansi atau penerima surat'} disabled={saving} required />
      </div>
      <div className='space-y-1.5'>
        <FieldLabel htmlFor='surat-perihal' icon={FileText} text='Perihal' />
        <Textarea id='surat-perihal' value={perihal} onChange={(e) => setPerihal(e.target.value)} rows={3} placeholder='Ringkasan isi atau perihal surat' disabled={saving} required />
      </div>
      <div className='grid grid-cols-1 gap-4 rounded-xl border bg-muted/30 p-3 sm:grid-cols-2'>
        <div className='space-y-1.5'>
          <FieldLabel htmlFor='surat-pengantaran' icon={Truck} text='Pengantaran (Opsional)' />
          <Input id='surat-pengantaran' list='surat-pengantaran-opts' value={pengantaran} onChange={(e) => setPengantaran(e.target.value)} maxLength={100} placeholder='Pilih atau ketik...' disabled={saving} />
          <datalist id='surat-pengantaran-opts'>{PENGANTARAN_OPTIONS.map((o) => <option key={o} value={o} />)}</datalist>
        </div>
        <div className='space-y-1.5'>
          <FieldLabel htmlFor='surat-status' icon={Activity} text='Status (Opsional)' />
          <Input id='surat-status' list='surat-status-opts' value={status} onChange={(e) => setStatus(e.target.value)} maxLength={50} placeholder='Pilih atau ketik...' disabled={saving} />
          <datalist id='surat-status-opts'>{STATUS_SURAT_OPTIONS.map((o) => <option key={o} value={o} />)}</datalist>
        </div>
      </div>
      {mode === 'create' && (
        <div className='space-y-1.5'>
          <FieldLabel icon={Paperclip} text='Lampiran Arsip (Opsional)' />
          <input ref={fileRef} type='file' accept={SURAT_ARSIP_ACCEPT_ATTR} className='hidden' onChange={(e) => { handlePickFile(e.target.files?.[0]); e.target.value = '' }} />
          {file ? (
            <div className='flex items-center justify-between gap-2 rounded-xl border bg-muted/40 px-3 py-2 text-sm'>
              <div className='flex min-w-0 items-center gap-2'><FileText className='size-4 shrink-0 text-primary' /><span className='truncate font-medium'>{file.name}</span><span className='shrink-0 text-xs text-muted-foreground'>{formatFileSize(file.size)}</span></div>
              <Button type='button' variant='ghost' size='icon-sm' disabled={saving} onClick={() => setFile(null)} aria-label='Hapus lampiran' className='cursor-pointer'><X className='size-4' /></Button>
            </div>
          ) : (
            <button type='button' disabled={saving} onClick={() => fileRef.current?.click()} className='flex w-full cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed p-4 text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:bg-primary/5'>
              <UploadCloud className='size-6 text-primary' /><span className='font-medium text-foreground'>Pilih berkas</span><span className='text-xs'>PDF, DOC, DOCX, JPG, PNG (maks 4 MB)</span>
            </button>
          )}
        </div>
      )}
      <div className='flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end'>
        <Button type='button' variant='outline' disabled={saving} onClick={onCancel} className='cursor-pointer gap-2'><X className='size-4' />Batal</Button>
        <Button type='submit' disabled={saving} className='cursor-pointer gap-2'>
          {saving ? <LoaderCircle className='size-4 animate-spin' /> : <Save className='size-4' />}
          {saving ? 'Menyimpan...' : mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Surat'}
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
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-3xl'>
        <DialogHeader className='flex-row items-center gap-3 border-b pb-4 text-left'>
          <div className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
            {mode === 'edit' ? <PencilLine className='size-5' /> : defaultJenis === 'MASUK' ? <Inbox className='size-5' /> : <Send className='size-5' />}
          </div>
          <div className='space-y-1'>
            <DialogTitle>{mode === 'edit' ? 'Edit Data Surat' : defaultJenis === 'MASUK' ? 'Catat Surat Masuk' : 'Catat Surat Keluar'}</DialogTitle>
            <DialogDescription>{mode === 'edit' ? 'Perbarui data surat. Arsip dikelola lewat menu Arsip.' : 'Isi data surat dan lampirkan arsip bila ada.'}</DialogDescription>
          </div>
        </DialogHeader>
        {open && <SuratFormBody key={formKey} mode={mode} defaultJenis={defaultJenis} item={item} saving={saving} setSaving={setSaving} onDone={() => { onSuccess(); onOpenChange(false) }} onCancel={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}
