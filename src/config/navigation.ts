import type { LucideIcon } from 'lucide-react'
import {
  ContactRound,
  FileText,
  Mail,
  Handshake,
  LayoutDashboard,
  ReceiptText,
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
        title: 'Surat Undangan',
        href: '/administrasi/surat-undangan',
        icon: Mail,
      },

      {
        title: 'Si Tatan',
        href: '/administrasi/sitatan',
        icon: ReceiptText,
      },
      {
        title: 'Surat & Disposisi',
        href: '/administrasi/surat-disposisi',
        icon: Mail,
      },

    ],
  },
]
