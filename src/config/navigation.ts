
import type { LucideIcon } from 'lucide-react'
import {
  Archive,
  ContactRound,
  FileCheck,
  FileText,
  Handshake,
  LayoutDashboard,
  Receipt,
  UserRound,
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
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
]

export const navigationGroups: NavigationGroup[] = [
  {
    title: 'Data SDM',
    icon: ContactRound,
    children: [
      {
        title: 'Organik',
        href: '/pegawai/organik',
        icon: UserRound,
      },
      {
        title: 'Pengelola Anggaran',
        href: '/pegawai/pengelola-anggaran',
        icon: Wallet,
      },
      {
        title: 'Mitra',
        href: '/pegawai/mitra',
        icon: Handshake,
      },
    ],
  },
  {
    title: 'Administrasi',
    icon: FileText,
    children: [
      {
        title: 'Surat Tugas',
        href: '/administrasi/surat-tugas',
        icon: FileText,
      },
      {
        title: 'Surat Pernyataan',
        href: '/administrasi/surat-pernyataan',
        icon: FileCheck,
      },
      {
        title: 'Pengeluaran Riil',
        href: '/administrasi/pengeluaran-riil',
        icon: Receipt,
      },
      {
        title: 'Arsip Dokumen',
        href: '/administrasi/arsip-dokumen',
        icon: Archive,
      },
    ],
  },
]
