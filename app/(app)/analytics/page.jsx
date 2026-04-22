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

export default function AnalyticsPage() {
  const { analyticsData, leads, pipelineStages } = useData()
  const { isAdmin } = useAuth()
  const [dateRange, setDateRange] = useState("30d")
  const [activeTab, setActiveTab] = useState("overview")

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

      <main className="flex-1 p-4 lg:p-6 space-y-6">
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
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
            <TabsTrigger value="sources">Lead Sources</TabsTrigger>
            {isAdmin && <TabsTrigger value="team">Team Performance</TabsTrigger>}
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
                      <AreaChart data={leadsOverTime}>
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
                    <BarChart data={pipelineValue} layout="vertical">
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
                      <BarChart data={conversionData}>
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
        </Tabs>
      </main>
    </div>
  )
}
