import type { LucideIcon } from 'lucide-react'
import {
  BadgeCheck,
  CalendarDays,
  ClipboardCheck,
  FolderOpen,
  Handshake,
  Inbox,
  LayoutDashboard,
  ReceiptText,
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
      { title: 'Surat Undangan', href: '/administrasi/surat-undangan', icon: CalendarDays },
      { title: 'Si Tatan', href: '/administrasi/sitatan', icon: ReceiptText },
      { title: 'Surat & Disposisi', href: '/administrasi/surat-disposisi', icon: Inbox },
      { title: 'Berita Acara', href: '/administrasi/berita-acara', icon: ClipboardCheck },
    ],
  },
]