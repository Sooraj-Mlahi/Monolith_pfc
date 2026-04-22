"use client"

import {
  Users,
  DollarSign,
  TrendingUp,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
} from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useData } from "@/contexts/data-context"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"]

function StatCard({ title, value, change, changeType, icon: Icon }) {
  const isPositive = changeType === "positive"
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center gap-1 text-xs">
          {isPositive ? (
            <ArrowUpRight className="h-3 w-3 text-green-500" />
          ) : (
            <ArrowDownRight className="h-3 w-3 text-red-500" />
          )}
          <span className={isPositive ? "text-green-500" : "text-red-500"}>
            {change}%
          </span>
          <span className="text-muted-foreground">from last month</span>
        </div>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const { currentUser, isAdmin, isAgent } = useAuth()
  const { analyticsData, leads, tasks, activityLog } = useData()
  const { overview, pipelineValue, leadsOverTime, leadsBySource, teamPerformance } = analyticsData

  const pendingTasks = tasks.filter((t) => t.status === "pending" || t.status === "in_progress")
  const recentActivity = activityLog.slice(0, 5)

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const getActivityIcon = (type) => {
    switch (type) {
      case "lead_created":
        return "bg-blue-500"
      case "stage_changed":
        return "bg-yellow-500"
      case "email_sent":
        return "bg-green-500"
      case "deal_won":
        return "bg-emerald-500"
      case "meeting_scheduled":
        return "bg-purple-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        title="Dashboard"
        actions={
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Lead
          </Button>
        }
      />

      <main className="flex-1 p-4 lg:p-6 space-y-6">
        {/* Welcome Section */}
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold tracking-tight">
            Welcome back, {currentUser?.name?.split(" ")[0]}!
          </h2>
          <p className="text-muted-foreground">
            Here&apos;s what&apos;s happening with your sales today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Leads"
            value={overview.totalLeads}
            change={overview.leadsChange}
            changeType={overview.leadsChange >= 0 ? "positive" : "negative"}
            icon={Users}
          />
          <StatCard
            title="Total Deals"
            value={overview.totalDeals}
            change={Math.abs(overview.dealsChange)}
            changeType={overview.dealsChange >= 0 ? "positive" : "negative"}
            icon={Target}
          />
          <StatCard
            title="Revenue"
            value={formatCurrency(overview.totalRevenue)}
            change={overview.revenueChange}
            changeType={overview.revenueChange >= 0 ? "positive" : "negative"}
            icon={DollarSign}
          />
          <StatCard
            title="Conversion Rate"
            value={`${overview.conversionRate}%`}
            change={overview.conversionChange}
            changeType={overview.conversionChange >= 0 ? "positive" : "negative"}
            icon={TrendingUp}
          />
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 lg:grid-cols-7">
          {/* Pipeline Value Chart */}
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Pipeline Value</CardTitle>
              <CardDescription>Value by stage in your pipeline</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pipelineValue}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis 
                      dataKey="stage" 
                      tick={{ fontSize: 12 }}
                      className="text-muted-foreground"
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `$${value / 1000}k`}
                      className="text-muted-foreground"
                    />
                    <Tooltip 
                      formatter={(value) => [formatCurrency(value), "Value"]}
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar 
                      dataKey="value" 
                      fill="hsl(var(--primary))"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Lead Sources Pie Chart */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Lead Sources</CardTitle>
              <CardDescription>Where your leads come from</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={leadsBySource}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="count"
                      nameKey="source"
                    >
                      {leadsBySource.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value, name, props) => [
                        `${value} leads (${props.payload.percentage}%)`,
                        props.payload.source
                      ]}
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {leadsBySource.map((source, index) => (
                  <div key={source.source} className="flex items-center gap-2 text-sm">
                    <div 
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-muted-foreground">{source.source}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid gap-4 lg:grid-cols-7">
          {/* Leads Over Time */}
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Leads & Deals Trend</CardTitle>
              <CardDescription>Monthly performance overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={leadsOverTime}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis 
                      dataKey="month" 
                      tick={{ fontSize: 12 }}
                      className="text-muted-foreground"
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      className="text-muted-foreground"
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="leads" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={{ fill: "#3b82f6" }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="deals" 
                      stroke="#22c55e" 
                      strokeWidth={2}
                      dot={{ fill: "#22c55e" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-blue-500" />
                  <span className="text-sm text-muted-foreground">Leads</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-green-500" />
                  <span className="text-sm text-muted-foreground">Deals</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity & Tasks */}
          <div className="lg:col-span-3 space-y-4">
            {/* Pending Tasks */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Pending Tasks</CardTitle>
                  <Badge variant="secondary">{pendingTasks.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {pendingTasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="flex items-start gap-3">
                    <div className={`mt-1 h-2 w-2 rounded-full ${
                      task.priority === "urgent" ? "bg-red-500" :
                      task.priority === "high" ? "bg-orange-500" :
                      task.priority === "medium" ? "bg-yellow-500" :
                      "bg-gray-500"
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{task.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
                {pendingTasks.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No pending tasks
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className={`mt-1 h-2 w-2 rounded-full ${getActivityIcon(activity.type)}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(activity.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Team Performance (Admin only) */}
        {(isAdmin || isAgent) && (
          <Card>
            <CardHeader>
              <CardTitle>Team Performance</CardTitle>
              <CardDescription>Individual team member metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {teamPerformance.map((member, index) => (
                  <div key={member.name} className="flex items-center gap-4">
                    <Avatar>
                      <AvatarFallback>
                        {member.name.split(" ").map((n) => n[0]).join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{member.name}</p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{member.leads} leads</span>
                        <span>{member.deals} deals</span>
                        <span>{formatCurrency(member.revenue)}</span>
                      </div>
                    </div>
                    <Badge variant={index === 0 ? "default" : "secondary"}>
                      #{index + 1}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
