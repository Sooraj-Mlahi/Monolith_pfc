"use client"

import { use } from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  DollarSign,
  Edit,
  Trash2,
  MoreHorizontal,
  Plus,
  Send,
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  ExternalLink,
} from "lucide-react"
import { useData } from "@/contexts/data-context"
import { useAuth } from "@/contexts/auth-context"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"

export default function LeadProfilePage({ params }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const { isAdmin, isAgent } = useAuth()
  const {
    getLeadById,
    updateLead,
    deleteLead,
    pipelineStages,
    getTasksByLead,
    getMessagesByLead,
    getMeetingsByLead,
    addTask,
    addMessage,
    users,
  } = useData()

  const lead = getLeadById(resolvedParams.id)
  const tasks = getTasksByLead(resolvedParams.id)
  const messages = getMessagesByLead(resolvedParams.id)
  const meetings = getMeetingsByLead(resolvedParams.id)

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false)
  const [noteText, setNoteText] = useState("")

  if (!lead) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header title="Lead Not Found" />
        <main className="flex-1 p-4 lg:p-6 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-lg font-semibold">Lead not found</h2>
            <p className="text-muted-foreground mt-1">
              The lead you&apos;re looking for doesn&apos;t exist.
            </p>
            <Button asChild className="mt-4">
              <Link href="/leads">Back to Leads</Link>
            </Button>
          </div>
        </main>
      </div>
    )
  }

  const stage = pipelineStages.find((s) => s.id === lead.stageId)

  const getInitials = (firstName, lastName) => {
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase()
  }

  const formatValue = (value) => {
    if (!value) return "$0"
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(value)
  }

  const formatDate = (dateString) => {
    if (!dateString) return "Never"
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return ""
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    })
  }

  const handleStageChange = (newStageId) => {
    updateLead(lead.id, { stageId: newStageId })
    const newStage = pipelineStages.find((s) => s.id === newStageId)
    toast.success(`Moved to ${newStage?.name}`)
  }

  const handleDelete = () => {
    deleteLead(lead.id)
    toast.success("Lead deleted")
    router.push("/leads")
  }

  const handleAddNote = () => {
    if (!noteText.trim()) return
    updateLead(lead.id, {
      notes: lead.notes ? `${lead.notes}\n\n${noteText}` : noteText,
    })
    setNoteText("")
    toast.success("Note added")
  }

  const handleAddTask = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    addTask({
      title: formData.get("title"),
      description: formData.get("description"),
      type: formData.get("type"),
      priority: formData.get("priority"),
      status: "pending",
      dueDate: formData.get("dueDate"),
      leadId: lead.id,
      assignedTo: formData.get("assignedTo"),
    })
    toast.success("Task created")
    setIsTaskDialogOpen(false)
    e.target.reset()
  }

  const handleEditLead = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    updateLead(lead.id, {
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      company: formData.get("company"),
      jobTitle: formData.get("jobTitle"),
      value: parseFloat(formData.get("value")) || 0,
    })
    toast.success("Lead updated")
    setIsEditDialogOpen(false)
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        title={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/leads">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <span>Lead Profile</span>
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href={`mailto:${lead.email}`}>
                <Mail className="h-4 w-4 mr-2" />
                Email
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={`tel:${lead.phone}`}>
                <Phone className="h-4 w-4 mr-2" />
                Call
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Lead
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive" onClick={handleDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Lead
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        }
      />

      <main className="flex-1 p-4 lg:p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Lead Info */}
          <div className="space-y-6">
            {/* Profile Card */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <Avatar className="h-20 w-20 mb-4">
                    <AvatarFallback className="text-xl">
                      {getInitials(lead.firstName, lead.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <h2 className="text-xl font-semibold">
                    {lead.firstName} {lead.lastName}
                  </h2>
                  <p className="text-muted-foreground">{lead.jobTitle}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span>{lead.company}</span>
                  </div>

                  <Separator className="my-4" />

                  {/* Stage Selector */}
                  <div className="w-full space-y-2">
                    <Label>Pipeline Stage</Label>
                    <Select value={lead.stageId} onValueChange={handleStageChange}>
                      <SelectTrigger>
                        <SelectValue>
                          {stage && (
                            <div className="flex items-center gap-2">
                              <span className={`h-2 w-2 rounded-full ${stage.color}`} />
                              {stage.name}
                            </div>
                          )}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {pipelineStages.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            <div className="flex items-center gap-2">
                              <span className={`h-2 w-2 rounded-full ${s.color}`} />
                              {s.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${lead.email}`} className="text-sm hover:underline">
                    {lead.email}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <a href={`tel:${lead.phone}`} className="text-sm hover:underline">
                    {lead.phone}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{lead.company}</span>
                </div>
              </CardContent>
            </Card>

            {/* Deal Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Deal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Value</span>
                  <span className="font-semibold">{formatValue(lead.value)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Probability</span>
                  <span className="font-semibold">{lead.probability}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Source</span>
                  <Badge variant="secondary">{lead.source}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Created</span>
                  <span className="text-sm">{formatDate(lead.createdAt)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Last Contact</span>
                  <span className="text-sm">{formatDate(lead.lastContactedAt)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            {lead.tags && lead.tags.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Tags</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {lead.tags.map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Activity & Details */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="activity" className="w-full">
              <TabsList>
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="tasks">Tasks ({tasks.length})</TabsTrigger>
                <TabsTrigger value="messages">Messages ({messages.length})</TabsTrigger>
                <TabsTrigger value="meetings">Meetings ({meetings.length})</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
              </TabsList>

              <TabsContent value="activity" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {messages.slice(0, 3).map((msg) => (
                        <div key={msg.id} className="flex gap-3">
                          <div className={`mt-1 h-2 w-2 rounded-full ${
                            msg.direction === "outbound" ? "bg-blue-500" : "bg-green-500"
                          }`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">
                              {msg.direction === "outbound" ? "Sent" : "Received"} {msg.channel}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {msg.subject || msg.content.slice(0, 50)}...
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDateTime(msg.createdAt)}
                            </p>
                          </div>
                        </div>
                      ))}
                      {tasks.slice(0, 2).map((task) => (
                        <div key={task.id} className="flex gap-3">
                          <div className={`mt-1 h-2 w-2 rounded-full ${
                            task.status === "completed" ? "bg-green-500" : "bg-yellow-500"
                          }`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{task.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {task.status === "completed" ? "Completed" : `Due ${formatDate(task.dueDate)}`}
                            </p>
                          </div>
                        </div>
                      ))}
                      {messages.length === 0 && tasks.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-8">
                          No activity yet
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="tasks" className="mt-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Tasks</CardTitle>
                    <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm">
                          <Plus className="h-4 w-4 mr-2" />
                          Add Task
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <form onSubmit={handleAddTask}>
                          <DialogHeader>
                            <DialogTitle>Create Task</DialogTitle>
                            <DialogDescription>
                              Add a new task for {lead.firstName} {lead.lastName}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="grid gap-4 py-4">
                            <div className="space-y-2">
                              <Label htmlFor="title">Title</Label>
                              <Input id="title" name="title" required />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="description">Description</Label>
                              <Textarea id="description" name="description" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="type">Type</Label>
                                <Select name="type" defaultValue="follow_up">
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="follow_up">Follow Up</SelectItem>
                                    <SelectItem value="meeting">Meeting</SelectItem>
                                    <SelectItem value="call">Call</SelectItem>
                                    <SelectItem value="email">Email</SelectItem>
                                    <SelectItem value="proposal">Proposal</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="priority">Priority</Label>
                                <Select name="priority" defaultValue="medium">
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="urgent">Urgent</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="low">Low</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="dueDate">Due Date</Label>
                              <Input id="dueDate" name="dueDate" type="datetime-local" required />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button type="submit">Create Task</Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {tasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex items-start gap-3 p-3 border rounded-lg"
                        >
                          {task.status === "completed" ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                          ) : (
                            <Clock className="h-5 w-5 text-yellow-500 mt-0.5" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">{task.title}</p>
                            {task.description && (
                              <p className="text-sm text-muted-foreground">
                                {task.description}
                              </p>
                            )}
                            <div className="flex items-center gap-4 mt-2">
                              <Badge variant="outline" className="text-xs">
                                {task.type.replace("_", " ")}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                Due: {formatDate(task.dueDate)}
                              </span>
                            </div>
                          </div>
                          <Badge
                            variant={
                              task.priority === "urgent"
                                ? "destructive"
                                : task.priority === "high"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {task.priority}
                          </Badge>
                        </div>
                      ))}
                      {tasks.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-8">
                          No tasks yet
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="messages" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Messages</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-4 rounded-lg ${
                            msg.direction === "outbound"
                              ? "bg-primary/5 ml-8"
                              : "bg-muted mr-8"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{msg.channel}</Badge>
                              <span className="text-xs text-muted-foreground">
                                {msg.direction === "outbound" ? "Sent" : "Received"}
                              </span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {formatDateTime(msg.createdAt)}
                            </span>
                          </div>
                          {msg.subject && (
                            <p className="font-medium mb-1">{msg.subject}</p>
                          )}
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      ))}
                      {messages.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-8">
                          No messages yet
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="meetings" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Scheduled Meetings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {meetings.map((meeting) => (
                        <div
                          key={meeting.id}
                          className="flex items-start gap-3 p-3 border rounded-lg"
                        >
                          <Calendar className="h-5 w-5 text-primary mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">{meeting.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatDateTime(meeting.startTime)}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline">{meeting.type}</Badge>
                              <span className="text-xs text-muted-foreground">
                                {meeting.location}
                              </span>
                            </div>
                          </div>
                          <Badge
                            variant={
                              meeting.status === "confirmed" ? "default" : "secondary"
                            }
                          >
                            {meeting.status}
                          </Badge>
                        </div>
                      ))}
                      {meetings.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-8">
                          No meetings scheduled
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="notes" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Notes</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {lead.notes && (
                      <div className="p-4 bg-muted rounded-lg whitespace-pre-wrap">
                        {lead.notes}
                      </div>
                    )}
                    <div className="space-y-2">
                      <Textarea
                        placeholder="Add a note..."
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        rows={3}
                      />
                      <Button onClick={handleAddNote} disabled={!noteText.trim()}>
                        Add Note
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>

      {/* Edit Lead Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <form onSubmit={handleEditLead}>
            <DialogHeader>
              <DialogTitle>Edit Lead</DialogTitle>
              <DialogDescription>
                Update the lead&apos;s information.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editFirstName">First Name</Label>
                  <Input
                    id="editFirstName"
                    name="firstName"
                    defaultValue={lead.firstName}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editLastName">Last Name</Label>
                  <Input
                    id="editLastName"
                    name="lastName"
                    defaultValue={lead.lastName}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="editEmail">Email</Label>
                <Input
                  id="editEmail"
                  name="email"
                  type="email"
                  defaultValue={lead.email}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editPhone">Phone</Label>
                <Input
                  id="editPhone"
                  name="phone"
                  type="tel"
                  defaultValue={lead.phone}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editCompany">Company</Label>
                  <Input
                    id="editCompany"
                    name="company"
                    defaultValue={lead.company}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editJobTitle">Job Title</Label>
                  <Input
                    id="editJobTitle"
                    name="jobTitle"
                    defaultValue={lead.jobTitle}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="editValue">Deal Value ($)</Label>
                <Input
                  id="editValue"
                  name="value"
                  type="number"
                  min="0"
                  step="1000"
                  defaultValue={lead.value}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
