
'use client'

import { useState } from 'react'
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

  function toggleGroup(title: string) {
    setOpenGroups((current) =>
      current.includes(title)
        ? current.filter((item) => item !== title)
        : [...current, title],
    )
  }

  return (
    <Sidebar
      collapsible='none'
      variant='inset'
      className='h-full overflow-hidden border-r border-sidebar-border'
    >
      <SidebarBrand />

      <SidebarContent className='min-h-0 flex-1 overflow-y-auto'>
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
