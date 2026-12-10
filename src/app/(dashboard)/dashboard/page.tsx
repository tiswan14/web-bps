import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  CalendarClock,
  FileCheck2,
  FileText,
  Plus,
  ReceiptText,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { requireUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Dashboard | Web BPS',
}

// ---------------------------------------------------------------------------
// DUMMY: semua angka dan nama di bawah ini hanya hiasan.
// Ganti dengan data asli dari database kalau nanti dibutuhkan.
// ---------------------------------------------------------------------------

type StatItem = {
  title: string
  value: number
  hint: string
  icon: LucideIcon
}

const STATS: StatItem[] = [
  {
    title: 'Surat Tugas',
    value: 24,
    hint: '+3 bulan ini',
    icon: FileText,
  },
  {
    title: 'Surat Pernyataan',
    value: 18,
    hint: '+2 bulan ini',
    icon: FileCheck2,
  },
  {
    title: 'Pengeluaran Riil',
    value: 31,
    hint: '+5 bulan ini',
    icon: ReceiptText,
  },
  {
    title: 'Pegawai Aktif',
    value: 13,
    hint: 'Organik BPS',
    icon: UserRound,
  },
]

type TodoItem = {
  label: string
  count: number
  href: string
}

const TODOS: TodoItem[] = [
  {
    label: 'Surat pernyataan masih Draft',
    count: 5,
    href: '/administrasi/surat-pernyataan',
  },
  {
    label: 'Pengeluaran riil belum diarsipkan',
    count: 3,
    href: '/administrasi/daftar-pengeluaran-riil',
  },
  {
    label: 'Surat tugas belum diarsipkan',
    count: 2,
    href: '/administrasi/surat-tugas',
  },
]

type ActivityItem = {
  jenis: string
  nama: string
  tanggal: string
  diarsipkan: boolean
  icon: LucideIcon
}

const ACTIVITIES: ActivityItem[] = [
  {
    jenis: 'Pengeluaran Riil',
    nama: 'Andi Pratama',
    tanggal: '8 Desember 2026',
    diarsipkan: false,
    icon: ReceiptText,
  },
  {
    jenis: 'Surat Pernyataan',
    nama: 'Siti Rahmawati',
    tanggal: '7 Desember 2026',
    diarsipkan: true,
    icon: FileCheck2,
  },
  {
    jenis: 'Surat Tugas',
    nama: 'Budi Santoso',
    tanggal: '5 Desember 2026',
    diarsipkan: true,
    icon: FileText,
  },
  {
    jenis: 'Pengeluaran Riil',
    nama: 'Dewi Lestari',
    tanggal: '4 Desember 2026',
    diarsipkan: true,
    icon: ReceiptText,
  },
  {
    jenis: 'Surat Pernyataan',
    nama: 'Rizky Hidayat',
    tanggal: '2 Desember 2026',
    diarsipkan: false,
    icon: FileCheck2,
  },
]

type ShortcutItem = {
  label: string
  href: string
}

const SHORTCUTS: ShortcutItem[] = [
  { label: 'Buat Surat Tugas', href: '/administrasi/surat-tugas' },
  { label: 'Buat Surat Pernyataan', href: '/administrasi/surat-pernyataan' },
  {
    label: 'Buat Pengeluaran Riil',
    href: '/administrasi/daftar-pengeluaran-riil',
  },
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
