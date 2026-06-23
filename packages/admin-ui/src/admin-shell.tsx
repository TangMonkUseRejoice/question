import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  cn
} from '@questionnaire/ui';
import { Command, LogOut, Menu } from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';

export type NavItem = {
  title: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  active?: boolean;
  onSelect?: () => void;
};

export type NavGroup = {
  title: string;
  items: NavItem[];
};

export type AdminShellProps = {
  title: string;
  version?: string;
  navGroups: NavGroup[];
  children: ReactNode;
  headerTitle?: string;
  userName?: string;
  onLogout?: () => void;
};

/**
 * 后台基础布局，提供固定侧栏、顶部栏和内容区。
 */
export function AdminShell({
  title,
  version = 'v1.0.0',
  navGroups,
  children,
  headerTitle = '调研管理',
  userName = 'admin',
  onLogout
}: AdminShellProps) {
  return (
    <div className="h-screen overflow-hidden bg-muted/30 text-foreground lg:grid lg:grid-cols-[216px_minmax(0,1fr)]">
      <aside className="hidden h-screen overflow-y-auto border-r bg-sidebar text-sidebar-foreground lg:block">
        <div className="flex h-16 items-center gap-2 border-b px-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Command className="size-4" />
          </div>
          <div className="grid text-sm leading-tight">
            <span className="truncate font-semibold">{title}</span>
            <span className="truncate text-xs text-muted-foreground">{version}</span>
          </div>
        </div>
        <nav className="space-y-5 px-2.5 py-4">
          {navGroups.map(group => (
            <div key={group.title}>
              <div className="px-2.5 pb-2 text-xs font-medium text-muted-foreground">{group.title}</div>
              <div className="space-y-1">
                {group.items.map(item => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={event => {
                      event.preventDefault();
                      item.onSelect?.();
                    }}
                    className={cn(
                      'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                      item.active && 'bg-sidebar-accent text-sidebar-accent-foreground'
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

      <div className="flex h-screen min-w-0 flex-col overflow-hidden">
        <header className="z-20 flex-none border-b bg-background/80 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4">
            <Button variant="outline" className="size-9 px-0 lg:hidden" aria-label="打开菜单">
              <Menu className="size-4" />
            </Button>
            <div className="hidden h-6 w-px bg-border lg:block" />
            <div className="text-sm font-medium text-muted-foreground">{headerTitle}</div>
            <div className="ml-auto flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full outline-none focus:ring-2 focus:ring-ring">
                    <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                      {userName.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="hidden text-sm text-muted-foreground sm:inline">{userName}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>账号</DropdownMenuLabel>
                  <DropdownMenuItem disabled>{userName}</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout}>
                    <LogOut className="size-4" />
                    退出登录
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
