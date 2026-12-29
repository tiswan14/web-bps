import type { LucideIcon } from 'lucide-react'
import {
  BadgeCheck,
  CalendarDays,
  ClipboardCheck,
  FileBadge2,
  FileText,
  FolderOpen,
  Handshake,
  Hash,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Mail,
  ScrollText,
  Send,
  UsersRound,
  Wallet,
} from 'lucide-react'

export type NavigationItem = {
  title: string
  description?: string
  href: string
  icon?: LucideIcon
  disabled?: boolean
}

export type NavigationGroup = {
  title: string
  icon: LucideIcon
  children: Array<NavigationItem | NavigationGroup>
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
      {
        title: 'Surat Masuk',
        description: 'Surat & disposisi',
        href: '/administrasi/surat-disposisi',
        icon: Inbox,
      },
      {
        title: 'Surat Keluar',
        icon: Mail,
        children: [
          {
            title: 'Undangan',
            description: 'Internal, eksternal',
            href: '/administrasi/surat-undangan',
            icon: CalendarDays,
          },
          {
            title: 'Permintaan',
            description: 'Formulir permintaan',
            href: '/administrasi/formulir-permintaan',
            icon: ListChecks,
          },
          { title: 'Keterangan', href: '/administrasi/surat-keterangan', icon: FileBadge2 },
          { title: 'Pengantar', href: '/administrasi/surat-pengantar', icon: Send },
          {
            title: 'Nota',
            description: 'Dinas, Memorandum',
            href: '/administrasi/nota-dinas',
            icon: FileText,
          },
          {
            title: 'Laporan',
            description: 'Laporan kegiatan',
            href: '/administrasi/laporan',
            icon: ScrollText,
          },
          {
            title: 'Serah Terima',
            description: 'BMN, Persediaan',
            href: '/administrasi/berita-acara',
            icon: ClipboardCheck,
          },
        ],
      },
      { title: 'Si Tatan', href: '/administrasi/sitatan', icon: Hash },
    ],
  },
]