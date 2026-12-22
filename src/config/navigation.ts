import type { LucideIcon } from 'lucide-react'
import {
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardCheck,
  FileBadge2,
  FileCheck2,
  FolderOpen,
  Handshake,
  Hash,
  Inbox,
  LayoutDashboard,
  ReceiptText,
  Send,
  UsersRound,
  Wallet,
} from 'lucide-react'

export type NavigationItem = {
  title: string
  href: string
  icon?: LucideIcon
  disabled?: boolean
}

export type NavigationGroup = {
  title: string
  icon: LucideIcon
  children: NavigationItem[]
}

export const mainNavigation: NavigationItem[] = [
  { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
]

export const navigationGroups: NavigationGroup[] = [
  {
    title: 'Data SDM',
    icon: UsersRound,
    children: [
      { title: 'Organik', href: '/pegawai/organik', icon: BadgeCheck },
      { title: 'Pengelola Anggaran', href: '/pegawai/pengelola-anggaran', icon: Wallet },
      { title: 'Mitra', href: '/pegawai/mitra', icon: Handshake },
    ],
  },
  {
    title: 'Administrasi',
    icon: FolderOpen,
    children: [
      { title: 'Surat Tugas', href: '/administrasi/surat-tugas', icon: BriefcaseBusiness },
      { title: 'Surat Pernyataan', href: '/administrasi/surat-pernyataan', icon: FileCheck2 },
      { title: 'Surat Undangan', href: '/administrasi/surat-undangan', icon: CalendarDays },
      { title: 'DPR', href: '/administrasi/daftar-pengeluaran-riil', icon: ReceiptText },
      { title: 'Si Tatan', href: '/administrasi/sitatan', icon: Hash },
      { title: 'Surat & Disposisi', href: '/administrasi/surat-disposisi', icon: Inbox },
      { title: 'Surat Keterangan', href: '/administrasi/surat-keterangan', icon: FileBadge2 },
      { title: 'Surat Pengantar', href: '/administrasi/surat-pengantar', icon: Send },
      { title: 'Berita Acara', href: '/administrasi/berita-acara', icon: ClipboardCheck },
    ],
  },
]
