"use client"

import { useState } from "react"
import {
  Bot,
  Play,
  Pause,
  Plus,
  Settings,
  Users,
  Mail,
  MessageSquare,
  Phone,
  Linkedin,
  BarChart3,
  MoreHorizontal,
  Edit,
  Copy,
  Trash2,
  ChevronRight,
  Zap,
} from "lucide-react"
import { useData } from "@/contexts/data-context"
import { useAuth } from "@/contexts/auth-context"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"

export default function AiSdrPage() {
  const { sequences, templates, updateSequence, batchSources } = useData()
  const { isAdmin } = useAuth()
  const [activeTab, setActiveTab] = useState("sequences")
  const [selectedSequence, setSelectedSequence] = useState(null)

  const handleToggleSequence = (sequenceId, currentStatus) => {
    const newStatus = currentStatus === "active" ? "paused" : "active"
    updateSequence(sequenceId, { status: newStatus })
    toast.success(`Sequence ${newStatus === "active" ? "activated" : "paused"}`)
  }

  const getStepIcon = (type) => {
    switch (type) {
      case "email":
        return Mail
      case "sms":
        return MessageSquare
      case "call":
        return Phone
      case "linkedin":
        return Linkedin
      default:
        return Mail
    }
  }

  const totalEnrolled = sequences.reduce((sum, s) => sum + s.enrolledLeads, 0)
  const avgResponseRate =
    sequences.length > 0
      ? (
          sequences.reduce((sum, s) => sum + s.responseRate, 0) / sequences.length
        ).toFixed(1)
      : 0

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        title="AI SDR"
        actions={
          isAdmin && (
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Sequence
            </Button>
          )
        }
      />

      <main className="flex-1 p-4 lg:p-6 space-y-6">
        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Sequences</p>
                  <p className="text-2xl font-bold">
                    {sequences.filter((s) => s.status === "active").length}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                  <Zap className="h-5 w-5 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Enrolled</p>
                  <p className="text-2xl font-bold">{totalEnrolled}</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Response Rate</p>
                  <p className="text-2xl font-bold">{avgResponseRate}%</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Email Templates</p>
                  <p className="text-2xl font-bold">{templates.length}</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-orange-500/10 flex items-center justify-center">
                  <Mail className="h-5 w-5 text-orange-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="sequences">Sequences</TabsTrigger>
            <TabsTrigger value="templates">Email Templates</TabsTrigger>
            <TabsTrigger value="batchdata">BatchData Sources</TabsTrigger>
          </TabsList>

          {/* Sequences Tab */}
          <TabsContent value="sequences" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-2">
              {sequences.map((sequence) => (
                <Card key={sequence.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg">{sequence.name}</CardTitle>
                          <Badge
                            variant={
                              sequence.status === "active" ? "default" : "secondary"
                            }
                          >
                            {sequence.status}
                          </Badge>
                        </div>
                        <CardDescription className="mt-1">
                          {sequence.description}
                        </CardDescription>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Sequence
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Copy className="h-4 w-4 mr-2" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Users className="h-4 w-4 mr-2" />
                            View Enrolled
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Sequence Steps */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-2">
                      {sequence.steps.map((step, index) => {
                        const Icon = getStepIcon(step.type)
                        return (
                          <div key={index} className="flex items-center">
                            <div className="flex flex-col items-center">
                              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                                <Icon className="h-4 w-4" />
                              </div>
                              <span className="text-[10px] text-muted-foreground mt-1">
                                Day {step.day}
                              </span>
                            </div>
                            {index < sequence.steps.length - 1 && (
                              <ChevronRight className="h-4 w-4 text-muted-foreground mx-1" />
                            )}
                          </div>
                        )
                      })}
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-lg font-semibold">{sequence.enrolledLeads}</p>
                        <p className="text-xs text-muted-foreground">Enrolled</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold">{sequence.completionRate}%</p>
                        <p className="text-xs text-muted-foreground">Completion</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold">{sequence.responseRate}%</p>
                        <p className="text-xs text-muted-foreground">Response</p>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Overall Progress</span>
                        <span>{sequence.completionRate}%</span>
                      </div>
                      <Progress value={sequence.completionRate} />
                    </div>

                    {/* Toggle */}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <Label htmlFor={`toggle-${sequence.id}`} className="text-sm">
                        {sequence.status === "active" ? "Active" : "Paused"}
                      </Label>
                      <Switch
                        id={`toggle-${sequence.id}`}
                        checked={sequence.status === "active"}
                        onCheckedChange={() =>
                          handleToggleSequence(sequence.id, sequence.status)
                        }
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-3">
              {templates.map((template) => (
                <Card key={template.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{template.name}</CardTitle>
                        <Badge variant="outline" className="mt-2">
                          {template.category}
                        </Badge>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Copy className="h-4 w-4 mr-2" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm font-medium truncate">{template.subject}</p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {template.body}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2 bg-muted/50 rounded">
                        <p className="text-sm font-semibold">{template.usageCount}</p>
                        <p className="text-[10px] text-muted-foreground">Used</p>
                      </div>
                      <div className="p-2 bg-muted/50 rounded">
                        <p className="text-sm font-semibold">{template.openRate}%</p>
                        <p className="text-[10px] text-muted-foreground">Opens</p>
                      </div>
                      <div className="p-2 bg-muted/50 rounded">
                        <p className="text-sm font-semibold">{template.clickRate}%</p>
                        <p className="text-[10px] text-muted-foreground">Clicks</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Add Template Card */}
              <Card className="border-dashed flex items-center justify-center min-h-[200px]">
                <Button variant="ghost" className="h-full w-full flex flex-col gap-2">
                  <Plus className="h-8 w-8 text-muted-foreground" />
                  <span className="text-muted-foreground">Add Template</span>
                </Button>
              </Card>
            </div>
          </TabsContent>

          {/* BatchData Tab */}
          <TabsContent value="batchdata" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-3">
              {batchSources.map((source) => (
                <Card key={source.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{source.name}</CardTitle>
                        <Badge
                          variant={
                            source.status === "connected" ? "default" : "secondary"
                          }
                          className="mt-2"
                        >
                          {source.status}
                        </Badge>
                      </div>
                      <Button variant="outline" size="sm">
                        {source.status === "connected" ? "Configure" : "Connect"}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {source.status === "connected" ? (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-lg font-semibold">
                              {source.recordsImported}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Records Imported
                            </p>
                          </div>
                          <div>
                            <p className="text-lg font-semibold">{source.matchRate}%</p>
                            <p className="text-xs text-muted-foreground">Match Rate</p>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Last sync:{" "}
                          {source.lastSync
                            ? new Date(source.lastSync).toLocaleString()
                            : "Never"}
                        </div>
                        <Button variant="outline" size="sm" className="w-full">
                          Sync Now
                        </Button>
                      </>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground">
                          Connect this source to start importing leads
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
