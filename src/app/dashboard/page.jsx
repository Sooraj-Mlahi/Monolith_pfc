"use client";
import React, { useState } from 'react';
import { dashboardStats } from '@/lib/mock-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { ArrowUpRight, TrendingUp, Users, Calendar, Mail } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';

export default function DashboardPage() {
  const { isAdmin } = useAuth();
  const [dateRange, setDateRange] = useState('30d');
  const stats = dashboardStats.admin;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <>
              <Select defaultValue="all">
                <SelectTrigger className="w-[140px] bg-background">
                  <SelectValue placeholder="Territory" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Territories</SelectItem>
                  <SelectItem value="ter-1">Downtown LA</SelectItem>
                  <SelectItem value="ter-2">Miami Beach</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="all">
                <SelectTrigger className="w-[140px] bg-background">
                  <SelectValue placeholder="Agent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Agents</SelectItem>
                  <SelectItem value="user-2">Alice Chen</SelectItem>
                  <SelectItem value="user-3">Bob Williams</SelectItem>
                </SelectContent>
              </Select>
            </>
          )}
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px] bg-background">
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
              <SelectItem value="ytd">Year to Date</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_leads}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <TrendingUp className="h-3 w-3 mr-1 text-emerald-500" />
              <span className="text-emerald-500 font-medium">+{stats.total_leads_trend}%</span> from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hot Leads</CardTitle>
            <span className="h-4 w-4 text-rose-500 flex items-center justify-center text-lg">🔥</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-600 dark:text-rose-500">{stats.hot_leads}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Active in pipeline
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bookings This {dateRange === '30d' ? 'Month' : 'Period'}</CardTitle>
            <Calendar className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-500">{stats.bookings_this_month}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Confirmed appointments
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Email Open Rate</CardTitle>
            <Mail className="h-4 w-4 text-brand-blue" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-brand-blue">{stats.email_open_rate}%</div>
            <div className="w-full bg-secondary rounded-full h-1.5 mt-2">
              <div className="bg-brand-blue h-1.5 rounded-full" style={{ width: `${stats.email_open_rate}%` }}></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        
        {/* Charts */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Outreach Funnel</CardTitle>
          </CardHeader>
          <CardContent className="pl-2 relative h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.funnel}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dx={-10} />
                <RechartsTooltip 
                  cursor={{fill: 'hsl(var(--muted))'}} 
                  contentStyle={{backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--popover-foreground))'}}
                />
                <Bar dataKey="value" fill="hsl(221, 83%, 53%)" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Bookings Trend</CardTitle>
          </CardHeader>
          <CardContent className="px-2 relative h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.bookings_trend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                <RechartsTooltip 
                  contentStyle={{backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--popover-foreground))'}}
                />
                <Line type="monotone" dataKey="bookings" stroke="#10b981" strokeWidth={3} dot={{r: 4, fill: '#10b981', strokeWidth: 0}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section: Tables */}
      <Tabs defaultValue="leaderboard" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="leaderboard">Agent Leaderboard</TabsTrigger>
          <TabsTrigger value="metrics">Detailed Metrics</TabsTrigger>
        </TabsList>
        <TabsContent value="leaderboard" className="border rounded-xl bg-card overflow-hidden">
          <div className="overflow-x-auto">
             <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase bg-muted/50 text-muted-foreground border-b">
                <tr>
                  <th className="px-4 py-3 font-medium">Agent Name</th>
                  <th className="px-4 py-3 font-medium">Hot Leads</th>
                  <th className="px-4 py-3 font-medium">Bookings</th>
                  <th className="px-4 py-3 font-medium">Tasks Done</th>
                  <th className="px-4 py-3 font-medium">Open Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {stats.agent_leaderboard.map((agent, i) => (
                  <tr key={i} className="hover:bg-muted/50">
                    <td className="px-4 py-3 font-medium">{agent.name}</td>
                    <td className="px-4 py-3 text-rose-600 dark:text-rose-400 font-semibold">{agent.hot_leads}</td>
                    <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400 font-semibold">{agent.bookings}</td>
                    <td className="px-4 py-3">{agent.tasks_completed}</td>
                    <td className="px-4 py-3">{agent.open_rate}%</td>
                  </tr>
                ))}
              </tbody>
             </table>
          </div>
        </TabsContent>
        <TabsContent value="metrics" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(stats.outreach).map(([key, value]) => {
              if (key === 'funnel') return null;
              const formatKey = key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
              return (
                <Card key={key}>
                  <CardHeader className="p-4 pb-2">
                    <CardTitle className="text-xs text-muted-foreground font-medium">{formatKey}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <div className="text-xl font-bold">{key.includes('rate') ? `${value}%` : value}</div>
                  </CardContent>
                </Card>
              )
            })}
        </TabsContent>
      </Tabs>
    </div>
  );
}
