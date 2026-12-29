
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
import { isEntryActive, SidebarNavigationGroup } from './sidebar/sidebar-navigation-group'

export function AppSidebar() {
  const pathname = usePathname()
  const [openGroups, setOpenGroups] = useState<string[]>(() =>
    navigationGroups
      .filter((group) => isEntryActive(group, pathname))
      .map((group) => group.title),
  )

  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      const saved = sessionStorage.getItem('sidebar-groups')
      if (saved) {
        const groups: string[] = JSON.parse(saved)
        setOpenGroups((current) => [...new Set([...current, ...groups])])
      }
      frame = requestAnimationFrame(() => {
        if (contentRef.current) {
          contentRef.current.scrollTop = Number(sessionStorage.getItem('sidebar-scroll'))
        }
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [])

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
            isOpen={openGroups.includes(group.title)}
            onToggle={toggleGroup}
          />
        ))}
      </SidebarContent>

      <SidebarFooter />
    </Sidebar>
  )
}
