"use client";
import React, { useState } from 'react';
import { bookings as mockBookings } from '@/lib/mock-data';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar as CalendarIcon, Clock, MapPin, Video, User } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';

export default function BookingsPage() {
  const { isAdmin } = useAuth();
  const [filter, setFilter] = useState('upcoming');
  
  const sortedBookings = [...mockBookings].sort((a,b) => new Date(a.scheduled_at) - new Date(b.scheduled_at));

  const StatusBadge = ({ status }) => {
    const map = {
      confirmed: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
      cancelled: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
      rescheduled: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    };
    return (
      <span className={`px-2 py-0.5 rounded text-xs font-semibold capitalize border border-transparent ${map[status]}`}>
        {status}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Bookings</h1>
        <div className="flex items-center gap-2">
          {isAdmin && (
             <Select defaultValue="all">
               <SelectTrigger className="w-[140px] bg-background">
                 <SelectValue placeholder="Agent" />
               </SelectTrigger>
               <SelectContent>
                 <SelectItem value="all">All Agents</SelectItem>
                 <SelectItem value="user-2">Alice Chen</SelectItem>
               </SelectContent>
             </Select>
          )}
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[140px] bg-background">
              <SelectValue placeholder="Status Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Times</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="past">Past</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="default">New Booking</Button>
        </div>
      </div>

      <div className="grid gap-4">
        {sortedBookings.map(booking => (
          <Card key={booking.id} className="hover:border-primary/50 transition-colors">
            <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6 justify-between sm:items-center">
              
              <div className="flex items-start sm:items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-xl shrink-0">
                  <CalendarIcon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{booking.lead_name}</h3>
                  <div className="flex flex-col sm:flex-row gap-y-1 sm:gap-x-4 text-sm text-muted-foreground mt-1">
                    <span className="flex items-center gap-1.5 whitespace-nowrap text-foreground font-medium">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      {formatDateTime(booking.scheduled_at)} ({booking.duration}m)
                    </span>
                    <span className="flex items-center gap-1.5 line-clamp-1" title={booking.property_address}>
                      <MapPin className="h-4 w-4" />
                      {booking.property_address}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-4 border-t sm:border-t-0 pt-4 sm:pt-0 shrink-0">
                <StatusBadge status={booking.status} />
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Reschedule</Button>
                  <Button variant="secondary" size="sm">Details</Button>
                </div>
              </div>

            </CardContent>
          </Card>
        ))}
        {sortedBookings.length === 0 && (
          <div className="text-center p-12 border rounded-xl bg-muted/20 text-muted-foreground">
            No bookings found.
          </div>
        )}
      </div>
    </div>
  );
}
