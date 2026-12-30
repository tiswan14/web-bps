import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  CalendarClock,
  ClipboardList,
  FileBadge2,
  Gavel,
  Handshake,
  Inbox,
  Mail,
  PackageCheck,
  Plus,
  Send,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { navigationGroups, type NavigationItem } from '@/config/navigation'
import { requireUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Dashboard | Web BPS',
}

// ---------------------------------------------------------------------------
// DUMMY: semua angka dan nama di bawah ini hanya hiasan.
// Ganti dengan data asli dari database kalau nanti dibutuhkan.
// ---------------------------------------------------------------------------

type StatItem = { title: string; value: number; hint: string; icon: LucideIcon }

const STATS: StatItem[] = [
  { title: 'Surat Masuk', value: 42, hint: '+6 bulan ini', icon: Inbox },
  { title: 'Surat Keluar', value: 96, hint: '+14 bulan ini', icon: Mail },
  { title: 'Pegawai Organik', value: 13, hint: 'Organik BPS', icon: UsersRound },
  { title: 'Mitra', value: 27, hint: 'Mitra statistik', icon: Handshake },
]

// daftar surat keluar diambil dari menu, angkanya dummy
const suratKeluar = navigationGroups
  .find((group) => group.title === 'Administrasi')
  ?.children.find((child) => child.title === 'Surat Keluar')

const SURAT_KELUAR =
  suratKeluar && 'children' in suratKeluar
    ? suratKeluar.children.filter((child): child is NavigationItem => 'href' in child)
    : []

const REKAP: Record<string, number> = {
  Dinas: 8,
  Keterangan: 12,
  Pengantar: 9,
  Keputusan: 4,
  Laporan: 6,
  Tugas: 24,
  Undangan: 15,
  Nota: 11,
  'Serah Terima': 7,
}

const TODOS = [
  { label: 'Surat masuk belum didisposisi', count: 3, href: '/administrasi/surat-disposisi' },
  { label: 'Surat tugas belum diarsipkan', count: 2, href: '/administrasi/surat-tugas' },
  { label: 'Surat undangan belum diarsipkan', count: 4, href: '/administrasi/surat-undangan' },
]

type ActivityItem = {
  jenis: string
  nama: string
  tanggal: string
  diarsipkan: boolean
  icon: LucideIcon
}

const ACTIVITIES: ActivityItem[] = [
  { jenis: 'Surat Masuk', nama: 'Andi Pratama', tanggal: '29 Desember 2026', diarsipkan: false, icon: Inbox },
  { jenis: 'Surat Keterangan', nama: 'Siti Rahmawati', tanggal: '28 Desember 2026', diarsipkan: true, icon: FileBadge2 },
  { jenis: 'Surat Tugas', nama: 'Budi Santoso', tanggal: '23 Desember 2026', diarsipkan: true, icon: ClipboardList },
  { jenis: 'Surat Pengantar', nama: 'Dewi Lestari', tanggal: '22 Desember 2026', diarsipkan: true, icon: Send },
  { jenis: 'Surat Keputusan', nama: 'Rizky Hidayat', tanggal: '18 Desember 2026', diarsipkan: false, icon: Gavel },
  { jenis: 'Serah Terima BMN', nama: 'Nina Kurnia', tanggal: '15 Desember 2026', diarsipkan: true, icon: PackageCheck },
]

const SHORTCUTS = [
  { label: 'Buat Surat Tugas', href: '/administrasi/surat-tugas' },
  { label: 'Buat Surat Undangan', href: '/administrasi/surat-undangan' },
  { label: 'Buat Nota Dinas', href: '/administrasi/nota-dinas' },
]

export default async function DashboardPage() {
  const user = await requireUser()

  return (
    <section className='space-y-6'>
      <div>
        <h2 className='text-2xl font-semibold tracking-tight text-foreground'>
          Selamat Datang
        </h2>
        <p className='text-sm text-muted-foreground'>
          Halo, {user.pegawai?.nama ?? user.username}. Selamat bekerja.
        </p>
      </div>

      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {STATS.map((stat) => (
          <div
            key={stat.title}
            className='flex items-start justify-between rounded-xl border bg-card p-4 shadow-sm'
          >
            <div className='space-y-1'>
              <p className='text-sm text-muted-foreground'>{stat.title}</p>
              <p className='text-3xl font-semibold tabular-nums tracking-tight'>
                {stat.value}
              </p>
              <p className='text-xs text-muted-foreground'>{stat.hint}</p>
            </div>

            <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
              <stat.icon className='size-5' />
            </div>
          </div>
        ))}
      </div>

      <div className='rounded-xl border bg-card shadow-sm'>
        <div className='border-b px-4 py-3'>
          <h3 className='text-sm font-semibold'>Rekap Surat Keluar</h3>
        </div>
        <div className='grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3'>
          {SURAT_KELUAR.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className='flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50'
            >
              {item.icon && <item.icon className='size-4 shrink-0 text-primary' />}
              <span className='min-w-0 flex-1 truncate text-sm'>{item.title}</span>
              <span className='text-sm font-semibold tabular-nums'>{REKAP[item.title] ?? 0}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className='grid gap-6 lg:grid-cols-3'>
        <div className='rounded-xl border bg-card shadow-sm lg:col-span-2'>
          <div className='flex items-center gap-2 border-b px-4 py-3'>
            <CalendarClock className='size-4 text-primary' />
            <h3 className='text-sm font-semibold'>Aktivitas Terbaru</h3>
          </div>

          <ul className='divide-y'>
            {ACTIVITIES.map((item) => (
              <li
                key={item.jenis + item.nama + item.tanggal}
                className='flex items-center gap-3 px-4 py-3'
              >
                <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
                  <item.icon className='size-4' />
                </div>

                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>{item.jenis}</p>
                  <p className='truncate text-xs text-muted-foreground'>
                    {item.nama} · {item.tanggal}
                  </p>
                </div>

                <Badge
                  variant={item.diarsipkan ? 'default' : 'secondary'}
                  className='shrink-0'
                >
                  {item.diarsipkan ? 'Diarsipkan' : 'Draft'}
                </Badge>
              </li>
            ))}
          </ul>
        </div>

        <div className='space-y-6'>
          <div className='rounded-xl border bg-card shadow-sm'>
            <div className='border-b px-4 py-3'>
              <h3 className='text-sm font-semibold'>Perlu Ditindaklanjuti</h3>
            </div>

            <ul className='divide-y'>
              {TODOS.map((todo) => (
                <li key={todo.label}>
                  <Link
                    href={todo.href}
                    className='flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50'
                  >
                    <span className='flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold tabular-nums text-primary'>
                      {todo.count}
                    </span>
                    <span className='min-w-0 flex-1 text-sm'>{todo.label}</span>
                    <ArrowRight className='size-4 shrink-0 text-muted-foreground' />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className='rounded-xl border bg-card shadow-sm'>
            <div className='border-b px-4 py-3'>
              <h3 className='text-sm font-semibold'>Pintasan Cepat</h3>
            </div>

            <div className='flex flex-col gap-2 p-4'>
              {SHORTCUTS.map((shortcut) => (
                <Link
                  key={shortcut.label}
                  href={shortcut.href}
                  className='inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors hover:bg-muted/50'
                >
                  <Plus className='size-4 text-primary' />
                  {shortcut.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
