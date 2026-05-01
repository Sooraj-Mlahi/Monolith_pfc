"use client"

import { useState } from "react"
import {
  Users,
  DollarSign,
  TrendingUp,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Calendar,
  ShieldCheck,
  Activity,
  BarChart2,
  Banknote,
  UserCheck,
  GitBranch,
  Clock,
} from "lucide-react"
import { useData } from "@/contexts/data-context"
import { useAuth } from "@/contexts/auth-context"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
  AreaChart,
  Area,
  Legend,
  FunnelChart,
  Funnel,
  LabelList,
} from "recharts"

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"]

function StatCard({ title, value, change, changeType, icon: Icon, description }) {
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
        <div className="flex items-center gap-1 text-xs mt-1">
          {change !== undefined && (
            <>
              {isPositive ? (
                <ArrowUpRight className="h-3 w-3 text-green-500" />
              ) : (
                <ArrowDownRight className="h-3 w-3 text-red-500" />
              )}
              <span className={isPositive ? "text-green-500" : "text-red-500"}>
                {Math.abs(change)}%
              </span>
            </>
          )}
          <span className="text-muted-foreground">{description}</span>
        </div>
      </CardContent>
    </Card>
  )
}

const ACTIVITY_ICONS = {
  lead_created: UserCheck,
  stage_changed: GitBranch,
  email_sent: Activity,
  deal_won: DollarSign,
  meeting_scheduled: Clock,
}

const ACTIVITY_COLORS = {
  lead_created: "text-blue-500 bg-blue-500/10",
  stage_changed: "text-purple-500 bg-purple-500/10",
  email_sent: "text-green-500 bg-green-500/10",
  deal_won: "text-emerald-500 bg-emerald-500/10",
  meeting_scheduled: "text-orange-500 bg-orange-500/10",
}

export default function AnalyticsPage() {
  const { analyticsData, leads, pipelineStages, activityLog } = useData()
  const { isAdmin } = useAuth()
  const [dateRange, setDateRange] = useState("30d")
  const [activeTab, setActiveTab] = useState("overview")
  const [auditFilter, setAuditFilter] = useState("all")

  const { overview, pipelineValue, leadsOverTime, leadsBySource, teamPerformance } = analyticsData

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  // Funnel data
  const funnelData = pipelineStages
    .filter((s) => s.id !== "lost")
    .map((stage) => {
      const stageLeads = leads.filter((l) => l.stageId === stage.id)
      return {
        name: stage.name,
        value: stageLeads.length,
        fill: COLORS[stage.order % COLORS.length],
      }
    })

  // Conversion rates between stages
  const conversionData = [
    { stage: "New → Contacted", rate: 75 },
    { stage: "Contacted → Qualified", rate: 60 },
    { stage: "Qualified → Proposal", rate: 45 },
    { stage: "Proposal → Negotiation", rate: 70 },
    { stage: "Negotiation → Won", rate: 85 },
  ]

  // Source performance with revenue
  const sourcePerformance = leadsBySource.map((source) => ({
    ...source,
    revenue: Math.floor(source.count * 15000 * Math.random() + 10000),
    conversionRate: Math.floor(Math.random() * 30 + 15),
  }))

  // Revenue metrics derived from won leads
  const wonLeads = leads.filter((l) => l.stageId === "won")
  const totalSaleVolume = wonLeads.reduce((sum, l) => sum + (l.value || 0), 0)
  const avgDealSize = wonLeads.length > 0 ? Math.round(totalSaleVolume / wonLeads.length) : 0
  const pipelineTotal = leads
    .filter((l) => !["won", "lost"].includes(l.stageId))
    .reduce((sum, l) => sum + (l.value || 0), 0)

  const revenueByStage = pipelineStages
    .filter((s) => !["won", "lost"].includes(s.id))
    .map((stage) => ({
      stage: stage.name,
      value: leads.filter((l) => l.stageId === stage.id).reduce((sum, l) => sum + (l.value || 0), 0),
      count: leads.filter((l) => l.stageId === stage.id).length,
    }))

  // Audit log filtering
  const auditTypes = ["all", ...new Set((activityLog || []).map((a) => a.type))]
  const filteredAudit = (activityLog || [])
    .filter((a) => auditFilter === "all" || a.type === auditFilter)
    .slice(0, 50)

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        title="Analytics"
        actions={
          <div className="flex items-center gap-2">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-[140px]">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="ytd">Year to date</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        }
      />

      <main className="flex-1 p-2 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 pb-24 sm:pb-6">
        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Leads"
            value={overview.totalLeads}
            change={overview.leadsChange}
            changeType={overview.leadsChange >= 0 ? "positive" : "negative"}
            icon={Users}
            description="vs last period"
          />
          <StatCard
            title="Total Deals"
            value={overview.totalDeals}
            change={Math.abs(overview.dealsChange)}
            changeType={overview.dealsChange >= 0 ? "positive" : "negative"}
            icon={Target}
            description="vs last period"
          />
          <StatCard
            title="Revenue"
            value={formatCurrency(overview.totalRevenue)}
            change={overview.revenueChange}
            changeType={overview.revenueChange >= 0 ? "positive" : "negative"}
            icon={DollarSign}
            description="vs last period"
          />
          <StatCard
            title="Conversion Rate"
            value={`${overview.conversionRate}%`}
            change={overview.conversionChange}
            changeType={overview.conversionChange >= 0 ? "positive" : "negative"}
            icon={TrendingUp}
            description="vs last period"
          />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full flex justify-start overflow-x-auto hide-scrollbar">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
            <TabsTrigger value="sources">Lead Sources</TabsTrigger>
            {isAdmin && <TabsTrigger value="team">Team Performance</TabsTrigger>}
            <TabsTrigger value="revenue">
              <Banknote className="h-3.5 w-3.5 mr-1.5" />Revenue
            </TabsTrigger>
            {isAdmin && (
              <TabsTrigger value="audit">
                <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />Audit Trail
              </TabsTrigger>
            )}
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-4 space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Leads & Deals Over Time */}
              <Card>
                <CardHeader>
                  <CardTitle>Leads & Deals Trend</CardTitle>
                  <CardDescription>Monthly acquisition and conversion</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={leadsOverTime} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                        <Legend />
                        <Area
                          type="monotone"
                          dataKey="leads"
                          stackId="1"
                          stroke="#3b82f6"
                          fill="#3b82f6"
                          fillOpacity={0.3}
                        />
                        <Area
                          type="monotone"
                          dataKey="deals"
                          stackId="2"
                          stroke="#22c55e"
                          fill="#22c55e"
                          fillOpacity={0.3}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Lead Sources Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Lead Sources</CardTitle>
                  <CardDescription>Distribution by acquisition channel</CardDescription>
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
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value, name, props) => [
                            `${value} leads (${props.payload.percentage}%)`,
                            props.payload.source,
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
                        <span className="ml-auto font-medium">{source.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Pipeline Value by Stage */}
            <Card>
              <CardHeader>
                <CardTitle>Pipeline Value by Stage</CardTitle>
                <CardDescription>Total deal value at each pipeline stage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={pipelineValue} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => `$${value / 1000}k`}
                      />
                      <YAxis type="category" dataKey="stage" tick={{ fontSize: 12 }} width={100} />
                      <Tooltip
                        formatter={(value) => [formatCurrency(value), "Value"]}
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pipeline Tab */}
          <TabsContent value="pipeline" className="mt-4 space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Conversion Funnel */}
              <Card>
                <CardHeader>
                  <CardTitle>Sales Funnel</CardTitle>
                  <CardDescription>Lead distribution across stages</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {funnelData.map((stage, index) => (
                      <div key={stage.name}>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span>{stage.name}</span>
                          <span className="font-medium">{stage.value} leads</span>
                        </div>
                        <div className="h-8 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${(stage.value / Math.max(...funnelData.map((s) => s.value))) * 100}%`,
                              backgroundColor: stage.fill,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Stage Conversion Rates */}
              <Card>
                <CardHeader>
                  <CardTitle>Stage Conversion Rates</CardTitle>
                  <CardDescription>Conversion between pipeline stages</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={conversionData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="stage" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={80} />
                        <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${v}%`} />
                        <Tooltip
                          formatter={(value) => [`${value}%`, "Conversion Rate"]}
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                        <Bar dataKey="rate" fill="#22c55e" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Pipeline Velocity */}
            <Card>
              <CardHeader>
                <CardTitle>Pipeline Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-2xl font-bold">12 days</p>
                    <p className="text-sm text-muted-foreground">Avg. Time in Pipeline</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-2xl font-bold">$47,500</p>
                    <p className="text-sm text-muted-foreground">Avg. Deal Size</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-2xl font-bold">28.8%</p>
                    <p className="text-sm text-muted-foreground">Win Rate</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-2xl font-bold">3.2</p>
                    <p className="text-sm text-muted-foreground">Avg. Touches to Close</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sources Tab */}
          <TabsContent value="sources" className="mt-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Source Performance</CardTitle>
                <CardDescription>Detailed metrics by lead source</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Source</TableHead>
                      <TableHead className="text-right">Leads</TableHead>
                      <TableHead className="text-right">Conversion</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">% of Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sourcePerformance.map((source) => (
                      <TableRow key={source.source}>
                        <TableCell className="font-medium">{source.source}</TableCell>
                        <TableCell className="text-right">{source.count}</TableCell>
                        <TableCell className="text-right">{source.conversionRate}%</TableCell>
                        <TableCell className="text-right">{formatCurrency(source.revenue)}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="secondary">{source.percentage}%</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Source Comparison Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Source Comparison</CardTitle>
                <CardDescription>Leads vs Revenue by source</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={sourcePerformance}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="source" tick={{ fontSize: 12 }} />
                      <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tick={{ fontSize: 12 }}
                        tickFormatter={(v) => `$${v / 1000}k`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Legend />
                      <Bar yAxisId="left" dataKey="count" name="Leads" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Bar yAxisId="right" dataKey="revenue" name="Revenue" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Team Tab */}
          {isAdmin && (
            <TabsContent value="team" className="mt-4 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Team Performance</CardTitle>
                  <CardDescription>Individual metrics for team members</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Team Member</TableHead>
                        <TableHead className="text-right">Leads</TableHead>
                        <TableHead className="text-right">Deals</TableHead>
                        <TableHead className="text-right">Revenue</TableHead>
                        <TableHead className="text-right">Win Rate</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {teamPerformance.map((member, index) => (
                        <TableRow key={member.name}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback>
                                  {member.name.split(" ").map((n) => n[0]).join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{member.name}</p>
                                <Badge variant={index === 0 ? "default" : "secondary"} className="text-[10px]">
                                  #{index + 1}
                                </Badge>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">{member.leads}</TableCell>
                          <TableCell className="text-right">{member.deals}</TableCell>
                          <TableCell className="text-right">{formatCurrency(member.revenue)}</TableCell>
                          <TableCell className="text-right">
                            {((member.deals / member.leads) * 100).toFixed(1)}%
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Team Revenue Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Revenue by Team Member</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={teamPerformance} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis type="number" tickFormatter={(v) => `$${v / 1000}k`} tick={{ fontSize: 12 }} />
                        <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={120} />
                        <Tooltip
                          formatter={(value) => [formatCurrency(value), "Revenue"]}
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                        <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Revenue Metrics Tab */}
          <TabsContent value="revenue" className="mt-4 space-y-6">
            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Sale Volume</CardTitle>
                  <Banknote className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totalSaleVolume)}</div>
                  <p className="text-xs text-muted-foreground mt-1">{wonLeads.length} closed deals</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Avg. Deal Size</CardTitle>
                  <BarChart2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(avgDealSize)}</div>
                  <p className="text-xs text-muted-foreground mt-1">Per closed deal</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Open Pipeline Value</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(pipelineTotal)}</div>
                  <p className="text-xs text-muted-foreground mt-1">Across active stages</p>
                </CardContent>
              </Card>
            </div>

            {/* Revenue by Stage chart */}
            <Card>
              <CardHeader>
                <CardTitle>Pipeline Value by Stage</CardTitle>
                <CardDescription>Total deal value currently in each active stage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueByStage}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="stage" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${v / 1000}k`} />
                      <Tooltip
                        formatter={(value, name) => [formatCurrency(value), "Pipeline Value"]}
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                      />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Won deals table */}
            <Card>
              <CardHeader>
                <CardTitle>Closed Won Deals</CardTitle>
                <CardDescription>All leads with confirmed sale prices</CardDescription>
              </CardHeader>
              <CardContent>
                {wonLeads.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No closed deals yet</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Lead</TableHead>
                        <TableHead>Company</TableHead>
                        <TableHead className="text-right">Sale Price</TableHead>
                        <TableHead>Closed</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {wonLeads.map((lead) => (
                        <TableRow key={lead.id}>
                          <TableCell className="font-medium">{lead.firstName} {lead.lastName}</TableCell>
                          <TableCell className="text-muted-foreground">{lead.company}</TableCell>
                          <TableCell className="text-right font-semibold text-green-600">
                            {formatCurrency(lead.value || 0)}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {new Date(lead.updatedAt).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Global Audit Trail Tab (Admin only) */}
          {isAdmin && (
            <TabsContent value="audit" className="mt-4 space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5" />
                        Global Audit Trail
                      </CardTitle>
                      <CardDescription>Platform-wide activity log visible to Superadmins only</CardDescription>
                    </div>
                    <Select value={auditFilter} onValueChange={setAuditFilter}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by type" />
                      </SelectTrigger>
                      <SelectContent>
                        {auditTypes.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t === "all" ? "All Events" : t.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    {filteredAudit.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">No activity found</p>
                    ) : (
                      filteredAudit.map((entry) => {
                        const Icon = ACTIVITY_ICONS[entry.type] || Activity
                        const colorClass = ACTIVITY_COLORS[entry.type] || "text-muted-foreground bg-muted"
                        return (
                          <div key={entry.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${colorClass}`}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{entry.description}</p>
                              <div className="flex items-center gap-3 mt-0.5">
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                  {entry.type.replace(/_/g, " ")}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(entry.createdAt).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                  {(activityLog || []).length > 50 && (
                    <p className="text-xs text-muted-foreground text-center mt-4">
                      Showing latest 50 of {activityLog.length} events
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  )
}
