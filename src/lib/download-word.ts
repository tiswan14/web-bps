import { toast } from 'sonner'

export async function downloadWord(url: string) {
  const id = toast.loading('Menyiapkan dokumen Word...')

  try {
    const res = await fetch(url)
    if (!res.ok) {
      const body = await res.json().catch(() => null)
      throw new Error(body?.error?.message ?? 'Gagal mengunduh dokumen Word.')
    }

    const match = res.headers.get('Content-Disposition')?.match(/filename\*=UTF-8''([^;]+)/)
    const href = URL.createObjectURL(await res.blob())
    const link = document.createElement('a')
    link.href = href
    link.download = match ? decodeURIComponent(match[1]) : 'Dokumen.docx'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(href)

    toast.success('Dokumen Word berhasil diunduh.', { id })
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Gagal mengunduh dokumen Word.', { id })
  }
}
