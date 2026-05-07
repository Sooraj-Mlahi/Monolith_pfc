"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Kanban, Users, CheckSquare, Mail, MoreHorizontal } from 'lucide-react';

export function MobileBottomTabBar() {
  const pathname = usePathname();

  const tabs = [
    { name: 'Pipeline', href: '/pipeline', icon: Kanban },
    { name: 'Leads', href: '/leads', icon: Users },
    { name: 'Tasks', href: '/tasks', icon: CheckSquare },
    { name: 'Inbox', href: '/inbox', icon: Mail },
    { name: 'More', href: '/dashboard', icon: MoreHorizontal },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-background pb-safe">
      <nav className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/');
          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 text-xs font-medium min-h-[44px]",
                isActive 
                  ? "text-brand-blue dark:text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <tab.icon className={cn("h-5 w-5 mb-0.5", isActive && "fill-current/20")} />
              {tab.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
