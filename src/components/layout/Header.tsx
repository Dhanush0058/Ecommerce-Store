import * as React from 'react'
import { Bell, ChevronRight, LogOut, Menu, Search, Settings, User } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { DateRangeFilter } from '@/components/shared/DateRangeFilter'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/context/AuthContext'
import { useFilters } from '@/context/FilterContext'

const ROUTE_META: Record<string, { title: string; breadcrumb: string }> = {
  '/': { title: 'Overview', breadcrumb: 'Dashboard' },
  '/sales': { title: 'Sales Analytics', breadcrumb: 'Sales Analytics' },
  '/transactions': { title: 'Transactions', breadcrumb: 'Transactions' },
  '/products': { title: 'Product Analytics', breadcrumb: 'Products' },
  '/customers': { title: 'Customer Analytics', breadcrumb: 'Customers' },
  '/reports': { title: 'Reports & Exports', breadcrumb: 'Reports' },
  '/settings': { title: 'Settings', breadcrumb: 'Settings' },
}

export function Header({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { txFilters, updateTxFilters } = useFilters()
  const [quickSearch, setQuickSearch] = React.useState(txFilters.search ?? '')

  const meta = ROUTE_META[location.pathname] ?? {
    title: 'Dashboard',
    breadcrumb: 'Overview',
  }

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateTxFilters({ search: quickSearch })
    if (location.pathname !== '/transactions') {
      navigate('/transactions')
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8E1] bg-white/95 backdrop-blur-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Mobile menu + Title + Breadcrumbs */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </Button>
          <div>
            <nav
              className="flex items-center gap-1 text-[11px] font-medium text-[#7B857D]"
              aria-label="Breadcrumb"
            >
              <Link to="/" className="hover:text-[#174D3A]">
                Growth Global
              </Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-[#174D3A]">{meta.breadcrumb}</span>
            </nav>
            <h1 className="font-display text-lg font-bold tracking-tight text-[#202923] sm:text-xl">
              {meta.title}
            </h1>
          </div>
        </div>

        {/* Right: Global Date Selector, Quick Search, Notifications, Profile */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="hidden lg:block">
            <DateRangeFilter compact />
          </div>

          <form
            onSubmit={handleQuickSearchSubmit}
            className="relative hidden sm:block"
          >
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-[#7B857D]" />
            <Input
              type="search"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Search TXN, Order, Customer..."
              className="w-52 pl-8 text-xs lg:w-60"
              aria-label="Quick search transactions"
            />
          </form>

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="relative"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4 text-[#202923]" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#174D3A]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel>Recent Activity</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigate('/transactions')}
                className="flex flex-col items-start gap-0.5"
              >
                <span className="text-xs font-medium text-[#202923]">
                  Pending payments awaiting settlement
                </span>
                <span className="text-[11px] text-[#7B857D]">
                  Review pending transactions in Transactions
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => navigate('/products')}
                className="flex flex-col items-start gap-0.5"
              >
                <span className="text-xs font-medium text-[#202923]">
                  Low stock alert: Bakuchiol Renewal Serum
                </span>
                <span className="text-[11px] text-[#7B857D]">
                  31 units remaining in inventory
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Admin Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="gap-2 px-2.5"
                aria-label="Admin profile menu"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#174D3A] text-[11px] font-bold text-white">
                  {user?.avatarInitials ?? 'AD'}
                </div>
                <span className="hidden text-xs font-medium text-[#202923] md:inline">
                  {user?.name ?? 'Admin'}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#202923]">
                    {user?.name}
                  </span>
                  <span className="text-[11px] font-normal text-[#7B857D]">
                    {user?.email}
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/settings')}>
                <User className="h-4 w-4 text-[#7B857D]" />
                <span>Admin Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/settings')}>
                <Settings className="h-4 w-4 text-[#7B857D]" />
                <span>API & Preferences</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => void logout()}
                className="text-red-600 focus:bg-red-50 focus:text-red-700"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile/Tablet Global Date Selector bar */}
      <div className="border-t border-[#E2E8E1] px-4 py-2 lg:hidden">
        <DateRangeFilter compact />
      </div>
    </header>
  )
}
