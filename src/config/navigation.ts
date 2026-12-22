import type { LucideIcon } from 'lucide-react'
import {
  BadgeCheck,
  CalendarDays,
  ClipboardCheck,
  FileBadge2,
  FolderOpen,
  Handshake,
  Hash,
  Inbox,
  LayoutDashboard,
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
    title: 'Persuratan',
    icon: FolderOpen,
    children: [
      { title: 'Surat Masuk & Disposisi', href: '/administrasi/surat-disposisi', icon: Inbox },
      { title: 'Surat Undangan', href: '/administrasi/surat-undangan', icon: CalendarDays },
      { title: 'Surat Keterangan', href: '/administrasi/surat-keterangan', icon: FileBadge2 },
      { title: 'Surat Pengantar', href: '/administrasi/surat-pengantar', icon: Send },
      { title: 'Si Tatan', href: '/administrasi/sitatan', icon: Hash },
      { title: 'Serah Terima', href: '/administrasi/berita-acara', icon: ClipboardCheck },
    ],
  },
]