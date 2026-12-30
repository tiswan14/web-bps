'use client'

import Link from 'next/link'
import { ChevronDown } from 'lucide-react'

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import type { NavigationGroup, NavigationItem } from '@/config/navigation'
import { cn } from '@/lib/utils'

type Entry = NavigationItem | NavigationGroup

type Props = {
  group: NavigationGroup
  pathname: string
  openGroups: string[]
  onToggle: (title: string) => void
}

const buttonClass =
  'h-auto min-h-10 cursor-pointer gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-accent hover:text-accent-foreground [&>span:last-child]:whitespace-normal'

export function isEntryActive(entry: Entry, pathname: string): boolean {
  if ('children' in entry) {
    return entry.children.some((child) => isEntryActive(child, pathname))
  }

  return pathname === entry.href || pathname.startsWith(`${entry.href}/`)
}

export function getActiveTitles(entries: Entry[], pathname: string): string[] {
  return entries.flatMap((entry) =>
    'children' in entry && isEntryActive(entry, pathname)
      ? [entry.title, ...getActiveTitles(entry.children, pathname)]
      : [],
  )
}

function GroupMenu({ group, pathname, openGroups, onToggle }: Props) {
  const isOpen = openGroups.includes(group.title)
  const Icon = group.icon

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        onClick={() => onToggle(group.title)}
        aria-expanded={isOpen}
        className={buttonClass}
      >
        <Icon className='size-4 shrink-0' />
        <span className='flex-1 text-left leading-tight'>{group.title}</span>
        <ChevronDown
          className={cn('size-4 shrink-0 transition-transform', isOpen && 'rotate-180')}
        />
      </SidebarMenuButton>

      {isOpen && (
        <SidebarMenu className='ml-3 mt-1.5 w-auto gap-1.5 border-l border-sidebar-border pl-1'>
          {group.children.map((child) =>
            'children' in child ? (
              <GroupMenu
                key={child.title}
                group={child}
                pathname={pathname}
                openGroups={openGroups}
                onToggle={onToggle}
              />
            ) : (
              <MenuLink key={child.href} item={child} pathname={pathname} />
            ),
          )}
        </SidebarMenu>
      )}
    </SidebarMenuItem>
  )
}

function MenuLink({ item, pathname }: { item: NavigationItem; pathname: string }) {
  const Icon = item.icon

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isEntryActive(item, pathname)}
        disabled={item.disabled}
        render={item.disabled ? undefined : <Link href={item.href} />}
        className={buttonClass}
      >
        {Icon && <Icon className='size-4 shrink-0' />}
        <span className='flex min-w-0 flex-col leading-tight'>
          <span>{item.title}</span>
          {item.description && (
            <span className='mt-0.5 text-xs font-normal text-muted-foreground'>
              {item.description}
            </span>
          )}
        </span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

export function SidebarNavigationGroup(props: Props) {
  return (
    <SidebarGroup className='px-2 py-1'>
      <SidebarGroupContent>
        <SidebarMenu className='gap-1.5'>
          <GroupMenu {...props} />
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}