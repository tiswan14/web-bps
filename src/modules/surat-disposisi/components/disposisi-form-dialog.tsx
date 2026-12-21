'use client'
import { useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createDisposisi, updateDisposisi } from '../services/surat-disposisi.service'
import type { DisposisiListItem, JenisSurat, PegawaiRingkas, SuratListItem } from '../types/surat-disposisi.type'
import { getTodayIso, JENIS_SURAT_LABEL } from '../utils/surat-disposisi.util'

export type PresetSurat = { id: string; jenis: JenisSurat; nomor: string; perihal: string }

type DisposisiFormDialogProps = {
  open: boolean
  mode: 'create' | 'edit'
  item: DisposisiListItem | null
  presetSurat: PresetSurat | null
  suratOptions: SuratListItem[]
  pegawaiOptions: PegawaiRingkas[]
  loadingOptions: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

type BodyProps = Omit<DisposisiFormDialogProps, 'open' | 'onOpenChange' | 'onSuccess'> & {
  saving: boolean
  setSaving: (v: boolean) => void
  onDone: () => void
  onCancel: () => void
}

function DisposisiFormBody({ mode, item, presetSurat, suratOptions, pegawaiOptions, loadingOptions, saving, setSaving, onDone, onCancel }: BodyProps) {
  const fixedSurat: PresetSurat | null = mode === 'edit' && item ? item.surat : presetSurat
  const [suratId, setSuratId] = useState(fixedSurat?.id ?? '')
  const [kepadaPegawaiId, setKepadaPegawaiId] = useState(item?.kepadaPegawaiId ?? '')
  const [tanggal, setTanggal] = useState(item?.tanggal ?? getTodayIso())
  const [instruksi, setInstruksi] = useState(item?.instruksi ?? '')
  const [error, setError] = useState<string | null>(null)

  const selectedSurat = suratOptions.find((s) => s.id === suratId)
  const suratLabel = selectedSurat ? `${selectedSurat.nomor} — ${selectedSurat.perihal}` : (loadingOptions ? 'Memuat daftar surat...' : 'Pilih surat...')
  const selectedPegawai = pegawaiOptions.find((p) => p.id === kepadaPegawaiId)
  const pegawaiLabel = selectedPegawai ? selectedPegawai.nama : (loadingOptions ? 'Memuat daftar pegawai...' : 'Pilih pegawai tujuan...')

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const targetSuratId = fixedSurat?.id ?? suratId
    if (!targetSuratId) { setError('Surat wajib dipilih.'); return }
    if (!kepadaPegawaiId) { setError('Pegawai tujuan wajib dipilih.'); return }
    if (!tanggal) { setError('Tanggal disposisi wajib diisi.'); return }
    if (!instruksi.trim()) { setError('Instruksi disposisi wajib diisi.'); return }
    setSaving(true)
    try {
      if (mode === 'edit' && item) {
        await updateDisposisi(item.id, { kepadaPegawaiId, tanggal, instruksi: instruksi.trim() })
        toast.success('Disposisi berhasil diperbarui.')
      } else {
        await createDisposisi({ suratId: targetSuratId, kepadaPegawaiId, tanggal, instruksi: instruksi.trim() })
        toast.success('Disposisi berhasil ditambahkan.')
      }
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan disposisi.')
    } finally { setSaving(false) }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className='space-y-4'>
      {error && <div className='rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive'>{error}</div>}
      <div className='space-y-1.5'>
        <Label>Surat Terkait</Label>
        {fixedSurat ? (
          <div className='space-y-1 rounded-lg border bg-muted/40 p-3 text-sm'>
            <div className='flex flex-wrap items-center gap-2'>
              <Badge variant='outline' className='px-1.5 py-0 text-[10px]'>{JENIS_SURAT_LABEL[fixedSurat.jenis]}</Badge>
              <span className='font-medium text-foreground'>{fixedSurat.nomor}</span>
            </div>
            <p className='line-clamp-2 text-xs text-muted-foreground'>{fixedSurat.perihal}</p>
          </div>
        ) : (
          <Select value={suratId} onValueChange={(v) => { if (v) setSuratId(v) }} disabled={saving || loadingOptions}>
            <SelectTrigger className='w-full'><SelectValue>{suratLabel}</SelectValue></SelectTrigger>
            <SelectContent className='max-h-72'>
              {suratOptions.length === 0 ? (
                <div className='px-3 py-2 text-xs text-muted-foreground'>Belum ada data surat.</div>
              ) : suratOptions.map((s) => (
                <SelectItem key={s.id} value={s.id}>[{s.jenis === 'MASUK' ? 'Masuk' : 'Keluar'}] {s.nomor} — {s.perihal}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <div className='space-y-1.5'>
          <Label>Diteruskan Kepada</Label>
          <Select value={kepadaPegawaiId} onValueChange={(v) => { if (v) setKepadaPegawaiId(v) }} disabled={saving || loadingOptions}>
            <SelectTrigger className='w-full'><SelectValue>{pegawaiLabel}</SelectValue></SelectTrigger>
            <SelectContent className='max-h-72'>
              {pegawaiOptions.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.nama}{p.jabatan ? ` (${p.jabatan})` : ''}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='disp-tanggal'>Tanggal Disposisi</Label>
          <Input id='disp-tanggal' type='date' value={tanggal} onChange={(e) => setTanggal(e.target.value)} disabled={saving} required />
        </div>
      </div>
      <div className='space-y-1.5'>
        <Label htmlFor='disp-instruksi'>Instruksi Disposisi</Label>
        <Textarea id='disp-instruksi' value={instruksi} onChange={(e) => setInstruksi(e.target.value)} rows={4} placeholder='Tuliskan arahan atau tindak lanjut...' disabled={saving} required />
      </div>
      <div className='flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end'>
        <Button type='button' variant='outline' disabled={saving} onClick={onCancel} className='cursor-pointer'>Batal</Button>
        <Button type='submit' disabled={saving} className='cursor-pointer gap-2'>
          {saving && <LoaderCircle className='size-4 animate-spin' />}
          <span>{saving ? 'Menyimpan...' : mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Disposisi'}</span>
        </Button>
      </div>
    </form>
  )
}

export function DisposisiFormDialog({ open, mode, item, presetSurat, suratOptions, pegawaiOptions, loadingOptions, onOpenChange, onSuccess }: DisposisiFormDialogProps) {
  const [saving, setSaving] = useState(false)
  const formKey = `${mode}-${item?.id ?? presetSurat?.id ?? 'new'}`
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!saving) onOpenChange(next) }}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>{mode === 'edit' ? 'Edit Disposisi' : 'Tambah Disposisi'}</DialogTitle>
          <DialogDescription>Catat arahan disposisi dan pegawai tujuan tindak lanjut.</DialogDescription>
        </DialogHeader>
        {open && <DisposisiFormBody key={formKey} mode={mode} item={item} presetSurat={presetSurat} suratOptions={suratOptions} pegawaiOptions={pegawaiOptions} loadingOptions={loadingOptions} saving={saving} setSaving={setSaving} onDone={() => { onSuccess(); onOpenChange(false) }} onCancel={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}
