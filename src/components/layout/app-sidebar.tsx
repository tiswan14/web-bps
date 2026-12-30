
'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

import {
  Sidebar,
  SidebarContent,
} from '@/components/ui/sidebar'
import { navigationGroups } from '@/config/navigation'
import { SidebarBrand } from './sidebar/sidebar-brand'
import { SidebarFooter } from './sidebar/sidebar-footer'
import { SidebarMainMenu } from './sidebar/sidebar-main-menu'
import { getActiveTitles, SidebarNavigationGroup } from './sidebar/sidebar-navigation-group'

export function AppSidebar() {
  const pathname = usePathname()
  const [openGroups, setOpenGroups] = useState<string[]>(() =>
    getActiveTitles(navigationGroups, pathname),
  )
  const [restored, setRestored] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  // 1. pulihkan menu yang terbuka
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const saved = sessionStorage.getItem('sidebar-groups')
      if (saved) setOpenGroups(JSON.parse(saved))
      setRestored(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  // 2. setelah menu terbuka, pulihkan posisi scroll
  useEffect(() => {
    if (restored && contentRef.current) {
      contentRef.current.scrollTop = Number(sessionStorage.getItem('sidebar-scroll'))
    }
  }, [restored])

  function toggleGroup(title: string) {
    const next = openGroups.includes(title)
      ? openGroups.filter((item) => item !== title)
      : [...openGroups, title]
    setOpenGroups(next)
    sessionStorage.setItem('sidebar-groups', JSON.stringify(next))
  }

  return (
    <Sidebar
      collapsible='none'
      variant='inset'
      className='h-full overflow-hidden border-r border-sidebar-border'
    >
      <SidebarBrand />

      <SidebarContent
        ref={contentRef}
        onScroll={(e) => sessionStorage.setItem('sidebar-scroll', String(e.currentTarget.scrollTop))}
        className='min-h-0 flex-1 overflow-y-auto'
      >
        <SidebarMainMenu />

        {navigationGroups.map((group) => (
          <SidebarNavigationGroup
            key={group.title}
            group={group}
            pathname={pathname}
            openGroups={openGroups}
            onToggle={toggleGroup}
          />
        ))}
      </SidebarContent>

      <SidebarFooter />
    </Sidebar>
  )
}
