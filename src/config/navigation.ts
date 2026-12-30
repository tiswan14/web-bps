
import type { LucideIcon } from 'lucide-react'
import {
  BadgeCheck,
  BookOpenText,
  Building2,
  CalendarDays,
  ClipboardList,
  FileBadge2,
  FolderOpen,
  Gavel,
  Handshake,
  Hash,
  Inbox,
  LayoutDashboard,
  Mail,
  NotebookPen,
  PackageCheck,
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
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
]

export const navigationGroups: NavigationGroup[] = [
  {
    title: 'Data SDM',
    icon: UsersRound,
    children: [
      {
        title: 'Organik',
        href: '/pegawai/organik',
        icon: BadgeCheck,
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
            title: 'Dinas',
            href: '/administrasi/surat-dinas',
            icon: Building2,
          },
          {
            title: 'Keterangan',
            href: '/administrasi/surat-keterangan',
            icon: FileBadge2,
          },
          {
            title: 'Pengantar',
            href: '/administrasi/surat-pengantar',
            icon: Send,
          },
          {
            title: 'Keputusan',
            href: '/administrasi/surat-keputusan',
            icon: Gavel,
          },
          {
            title: 'Laporan',
            href: '/administrasi/laporan',
            icon: BookOpenText,
          },
          {
            title: 'Tugas',
            href: '/administrasi/surat-tugas',
            icon: ClipboardList,
          },
          {
            title: 'Undangan',
            description: 'Internal, Eksternal',
            href: '/administrasi/surat-undangan',
            icon: CalendarDays,
          },
          {
            title: 'Nota',
            description: 'Dinas, Memorandum',
            href: '/administrasi/nota-dinas',
            icon: NotebookPen,
          },
          {
            title: 'Serah Terima',
            description: 'BMN, Persediaan',
            href: '/administrasi/berita-acara',
            icon: PackageCheck,
          },
        ],
      },
      {
        title: 'Si Tatan',
        href: '/administrasi/sitatan',
        icon: Hash,
      },
    ],
  },
]
