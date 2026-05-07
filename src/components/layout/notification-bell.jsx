"use client";
import React from 'react';
import { Bell } from 'lucide-react';
import { notifications } from '@/lib/mock-data';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDateTime } from '@/lib/utils';
import Link from 'next/link';

export function NotificationBell() {
  const unreadCount = notifications.filter(n => !n.read).length;

  const getIconColor = (type) => {
    switch (type) {
      case 'hot_lead': return 'bg-rose-500/15 text-rose-600 dark:text-rose-400';
      case 'task_assigned': return 'bg-blue-500/15 text-blue-600 dark:text-blue-400';
      case 'booking_confirmed': return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400';
      case 'contract_signed': return 'bg-violet-500/15 text-violet-600 dark:text-violet-400';
      default: return 'bg-slate-500/15 text-slate-600 dark:text-slate-400';
    }
  };

  const getLink = (notif) => {
    if (notif.type === 'task_assigned') return '/tasks';
    if (notif.type === 'booking_confirmed') return '/bookings';
    return `/leads/${notif.lead_id}`;
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative w-10 h-10 rounded-full" aria-label="Notifications">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive flex items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between p-4 border-b">
          <h4 className="font-semibold">Notifications</h4>
          <Button variant="ghost" size="sm" className="h-auto px-2 py-1 text-xs">
            Mark all read
          </Button>
        </div>
        <ScrollArea className="h-80">
          <div className="flex flex-col">
            {notifications.map((notif) => (
              <Link
                key={notif.id}
                href={getLink(notif)}
                className={`p-4 border-b last:border-0 hover:bg-muted/50 transition-colors flex gap-3 ${!notif.read ? 'bg-primary/5' : ''}`}
              >
                <div className={`mt-1 shrink-0 h-2 w-2 rounded-full ${getIconColor(notif.type).split(' ')[0]}`} />
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">{notif.title}</p>
                  <p className="text-sm text-muted-foreground">{notif.message}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(notif.created_at)}</p>
                </div>
              </Link>
            ))}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
