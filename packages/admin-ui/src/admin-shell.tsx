import { Button, cn } from "@questionnaire/ui"
import { Bell, Command, Menu, Search } from "lucide-react"
import type { ComponentType, ReactNode } from "react"

export interface NavItem {
  title: string
  href: string
  icon: ComponentType<{ className?: string }>
  active?: boolean
}

export interface NavGroup {
  title: string
  items: NavItem[]
}

export interface AdminShellProps {
  title: string
  version?: string
  navGroups: NavGroup[]
  children: ReactNode
  headerSlot?: ReactNode
}

export function AdminShell({ title, version = "v1.0.0", navGroups, children, headerSlot }: AdminShellProps) {
  return (
    <div className="min-h-screen bg-muted/30 text-foreground lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="hidden border-r bg-sidebar text-sidebar-foreground lg:block">
        <div className="flex h-16 items-center gap-3 border-b px-4">
          <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Command className="size-4" />
          </div>
          <div className="grid text-sm leading-tight">
            <span className="truncate font-semibold">{title}</span>
            <span className="truncate text-xs text-muted-foreground">{version}</span>
          </div>
        </div>
        <nav className="space-y-5 px-3 py-4">
          {navGroups.map((group) => (
            <div key={group.title}>
              <div className="px-3 pb-2 text-xs font-medium text-muted-foreground">{group.title}</div>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      item.active && "bg-sidebar-accent text-sidebar-accent-foreground"
                    )}
                  >
                    <item.icon className="size-4" />
                    {item.title}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4">
            <Button variant="outline" className="size-9 px-0 lg:hidden" aria-label="打开菜单">
              <Menu className="size-4" />
            </Button>
            <div className="hidden h-6 w-px bg-border lg:block" />
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border bg-background px-3 py-2 text-sm text-muted-foreground sm:max-w-md">
              <Search className="size-4" />
              <span className="truncate">搜索问卷、答卷、发布渠道</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              {headerSlot}
              <Button variant="outline" className="size-9 px-0" aria-label="通知">
                <Bell className="size-4" />
              </Button>
              <div className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                Q
              </div>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6">{children}</main>
      </div>
    </div>
  )
}
