'use client'

import { useState, useSyncExternalStore } from 'react'
import {
  LogOut,
  Moon,
  Sun,
  type LucideIcon,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { LogoutDialog } from './logout-dialog'

import { AppBreadcrumb } from './app-breadcrumb'

const THEME_OPTIONS: { value: string; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]

// Agar tanda tema aktif baru muncul setelah halaman tampil di browser.
const subscribeNoop = () => () => {}

type AppHeaderProps = {
  userName: string
  userRole: string
}

export function AppHeader({ userName, userRole }: AppHeaderProps) {
  const [isLogoutOpen, setIsLogoutOpen] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )

  const formattedUserName = userName
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())

  const initials = formattedUserName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

  return (
    <>
      <header className='sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between gap-3 rounded-r-xl border border-l-0 border-border bg-background px-4 sm:px-6'>
        {/* Breadcrumb */}
        <AppBreadcrumb />

        {/* Header actions */}
        <div className='flex shrink-0 items-center gap-3 sm:gap-4'>
          {/* Theme */}
          <div
            role='group'
            aria-label='Pilih tema'
            className='flex items-center gap-0.5 rounded-lg border border-border bg-muted/30 p-0.5'
          >
            {THEME_OPTIONS.map((option) => {
              const isActive = mounted && resolvedTheme === option.value

              return (
                <Button
                  key={option.value}
                  type='button'
                  variant='ghost'
                  size='icon'
                  title={option.label}
                  aria-label={`Tema ${option.label}`}
                  aria-pressed={isActive}
                  onClick={() => setTheme(option.value)}
                  className={cn(
                    'size-8 cursor-pointer text-muted-foreground',
                    isActive &&
                      'bg-background text-primary shadow-sm hover:bg-background hover:text-primary',
                  )}
                >
                  <option.icon className='size-4' />
                </Button>
              )
            })}
          </div>

          {/* User information */}
          <div className='flex items-center gap-2.5'>
            <div className='flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground'>
              {initials || 'U'}
            </div>

            <div className='hidden min-w-0 leading-tight sm:block'>
              <p className='max-w-36 truncate text-sm font-medium text-foreground'>
                {formattedUserName}
              </p>

              <p className='mt-0.5 text-xs capitalize text-muted-foreground'>
                {userRole.toLowerCase()}
              </p>
            </div>
          </div>

          <Separator orientation='vertical' className='h-8' />

          {/* Logout */}
          <Button
            type='button'
            variant='ghost'
            size='icon'
            onClick={() => setIsLogoutOpen(true)}
            className='size-9 cursor-pointer bg-destructive/10 text-destructive hover:bg-destructive hover:text-white'
            aria-label='Logout'
            title='Logout'
          >
            <LogOut className='size-4' />
          </Button>
        </div>
      </header>

      {/* Logout dialog */}
      <LogoutDialog
        open={isLogoutOpen}
        onOpenChange={setIsLogoutOpen}
      />
    </>
  )
}
