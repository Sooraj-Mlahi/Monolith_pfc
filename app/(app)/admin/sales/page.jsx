"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useData } from "@/contexts/data-context"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { DollarSign, TrendingUp, Home, Calculator } from "lucide-react"

const salesOverTimeData = [
  { month: "Jan", units: 12, volume: 3200000 },
  { month: "Feb", units: 15, volume: 4100000 },
  { month: "Mar", units: 18, volume: 5200000 },
  { month: "Apr", units: 14, volume: 3800000 },
  { month: "May", units: 22, volume: 6100000 },
  { month: "Jun", units: 19, volume: 5400000 },
]

const agentSalesData = [
  {
    id: "1",
    name: "Sarah Johnson",
    units: 24,
    volume: 6750000,
    avgPrice: 281250,
  },
  {
    id: "2",
    name: "Michael Chen",
    units: 18,
    volume: 5100000,
    avgPrice: 283333,
  },
  {
    id: "3",
    name: "Emily Davis",
    units: 15,
    volume: 4200000,
    avgPrice: 280000,
  },
  {
    id: "4",
    name: "James Wilson",
    units: 12,
    volume: 3400000,
    avgPrice: 283333,
  },
]

const chartConfig = {
  volume: {
    label: "Volume",
    color: "hsl(var(--primary))",
  },
}

export default function SalesPage() {
  const { hasPermission } = useAuth()
  const [period, setPeriod] = useState("month")

  const totalUnits = agentSalesData.reduce((sum, a) => sum + a.units, 0)
  const totalVolume = agentSalesData.reduce((sum, a) => sum + a.volume, 0)
  const avgPrice = totalVolume / totalUnits

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  if (!hasPermission("view_all_analytics")) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 p-4 md:p-6">
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">
              You do not have permission to access this page.
            </p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Sales Performance</h1>
              <p className="text-muted-foreground">
                Track closed deals and revenue across the team
              </p>
            </div>
            <Tabs value={period} onValueChange={setPeriod}>
              <TabsList>
                <TabsTrigger value="month" className="min-h-[44px]">
                  Month
                </TabsTrigger>
                <TabsTrigger value="quarter" className="min-h-[44px]">
                  Quarter
                </TabsTrigger>
                <TabsTrigger value="year" className="min-h-[44px]">
                  Year
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                    <Home className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Total Units Closed
                    </p>
                    <p className="text-3xl font-bold">{totalUnits}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <DollarSign className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Total Sales Volume
                    </p>
                    <p className="text-3xl font-bold">
                      {formatCurrency(totalVolume)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                    <Calculator className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Average Sale Price
                    </p>
                    <p className="text-3xl font-bold">{formatCurrency(avgPrice)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sales Over Time Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Sales Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesOverTimeData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="month"
                      className="text-xs fill-muted-foreground"
                    />
                    <YAxis
                      className="text-xs fill-muted-foreground"
                      tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`}
                    />
                    <Tooltip
                      content={<ChartTooltipContent />}
                      formatter={(value) => formatCurrency(value)}
                    />
                    <Line
                      type="monotone"
                      dataKey="volume"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--primary))" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Sales by Agent Table */}
          <Card>
            <CardHeader>
              <CardTitle>Sales by Agent</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Agent</TableHead>
                      <TableHead className="text-right">Units</TableHead>
                      <TableHead className="text-right">Volume</TableHead>
                      <TableHead className="text-right">Avg Price</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agentSalesData.map((agent) => (
                      <TableRow key={agent.id}>
                        <TableCell className="font-medium">{agent.name}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="secondary">{agent.units}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(agent.volume)}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {formatCurrency(agent.avgPrice)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
