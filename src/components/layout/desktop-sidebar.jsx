"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';
import { 
  Building2, LayoutDashboard, Kanban, Users, LayoutList, 
  Inbox, Calendar, BarChart3, Settings, Map, Users2, Bot
} from 'lucide-react';

export function DesktopSidebar() {
  const pathname = usePathname();
  const { isAdmin } = useAuth();

  const mainNav = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Pipeline', href: '/pipeline', icon: Kanban },
    { name: 'Leads', href: '/leads', icon: Users },
    { name: 'Tasks', href: '/tasks', icon: LayoutList },
    { name: 'Inbox', href: '/inbox', icon: Inbox },
    { name: 'Bookings', href: '/bookings', icon: Calendar },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  const adminNav = [
    { name: 'Territories', href: '/admin/territories', icon: Map },
    { name: 'Team', href: '/admin/team', icon: Users2 },
    { name: 'AI Settings', href: '/admin/ai-sdr/prompt-editor', icon: Bot },
  ];

  const NavItem = ({ item }) => {
    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
    return (
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium min-h-[44px] transition-colors",
          isActive 
            ? "bg-primary/10 text-brand-blue dark:text-primary" 
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <item.icon className={cn("h-5 w-5", isActive ? "text-brand-blue dark:text-primary" : "text-muted-foreground")} />
        {item.name}
      </Link>
    );
  };

  return (
    <div className="hidden md:flex w-64 flex-col fixed inset-y-0 z-50 border-r bg-card">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-brand-navy dark:bg-primary text-white p-2 rounded-lg">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">PFC Command</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 scrollbar-thin">
        <nav className="flex flex-col gap-1">
          {mainNav.map((item) => <NavItem key={item.name} item={item} />)}
        </nav>

        {isAdmin && (
          <div className="mt-8">
            <h4 className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Admin
            </h4>
            <nav className="flex flex-col gap-1">
              {adminNav.map((item) => <NavItem key={item.name} item={item} />)}
            </nav>
          </div>
        )}
      </div>
    </div>
  );
}
