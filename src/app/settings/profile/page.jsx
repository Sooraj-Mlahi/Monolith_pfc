"use client";
import React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarIcon } from 'lucide-react';

export default function ProfileSettingsPage() {
  const { user } = useAuth();
  
  if (!user) return null;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your personal information and preferences.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name</label>
              <Input defaultValue={user.full_name} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email (Read Only)</label>
              <Input defaultValue={user.email} disabled className="bg-muted/50" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone</label>
              <Input defaultValue={user.phone} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Timezone</label>
              <Select defaultValue={user.timezone}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                  <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                  <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                  <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t bg-muted/20 px-6 py-4">
          <Button>Save Changes</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Calendar Integration</CardTitle>
          <CardDescription>Connect your Google Calendar to sync bookings.</CardDescription>
        </CardHeader>
        <CardContent>
          {user.calendar_connected ? (
            <div className="flex items-center justify-between p-4 border rounded-lg bg-green-500/5 border-green-500/20">
              <div className="flex items-center gap-3">
                 <div className="w-2 h-2 rounded-full bg-green-500"></div>
                 <div>
                   <p className="font-medium text-sm text-green-700 dark:text-green-400">Connected to Google Calendar</p>
                   <p className="text-xs text-muted-foreground">{user.calendar_email}</p>
                 </div>
              </div>
              <Button variant="outline" size="sm" className="bg-background">Disconnect</Button>
            </div>
          ) : (
            <div className="p-6 border border-dashed rounded-lg flex flex-col items-center justify-center text-center space-y-3">
              <div className="bg-primary/10 p-3 rounded-full"><CalendarIcon className="h-6 w-6 text-primary" /></div>
              <div>
                <p className="font-semibold">No calendar connected</p>
                <p className="text-sm text-muted-foreground max-w-[250px] mt-1">Connect to automatically block out times when you&apos;re busy.</p>
              </div>
              <Button className="mt-2 text-white bg-[#4285F4] hover:bg-[#3367D6] shadow-sm">
                Connect Google Calendar
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
          <CardHeader>
              <CardTitle>Security</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Current Password</label>
                <Input type="password" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">New Password</label>
                    <Input type="password" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Confirm Password</label>
                    <Input type="password" />
                  </div>
              </div>
          </CardContent>
          <CardFooter className="border-t bg-muted/20 px-6 py-4">
          <Button variant="outline">Update Password</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
