import { toast } from 'sonner'

export async function downloadSuratUndanganWord(id: string) {
  const toastId = toast.loading('Menyiapkan dokumen Word...')

  try {
    const response = await fetch(`/api/surat-undangan/${id}/document`)

    if (!response.ok) {
      throw new Error('Gagal mengunduh dokumen.')
    }

    const disposition = response.headers.get('Content-Disposition') ?? ''
    const match = disposition.match(/filename\*=UTF-8''([^;]+)/)
    const filename = match
      ? decodeURIComponent(match[1])
      : 'Surat-Undangan.docx'

    const url = URL.createObjectURL(await response.blob())
    const link = document.createElement('a')

    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)

    toast.success('Dokumen Word berhasil diunduh.', { id: toastId })
  } catch {
    toast.error('Gagal mengunduh dokumen Word.', { id: toastId })
  }
}
