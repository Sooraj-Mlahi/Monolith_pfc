"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import {
  Plus,
  Calendar,
  Clock,
  Video,
  MapPin,
  Users,
  MoreHorizontal,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react"
import { useData } from "@/contexts/data-context"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
]

export default function SchedulingPage() {
  const { meetings, addMeeting, updateMeeting, deleteMeeting, leads, getLeadById } = useData()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [viewMode, setViewMode] = useState("month") // month, week, day
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()

  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1)
    const lastDay = new Date(currentYear, currentMonth + 1, 0)
    const startPadding = firstDay.getDay()
    const days = []

    // Previous month padding
    const prevMonth = new Date(currentYear, currentMonth, 0)
    for (let i = startPadding - 1; i >= 0; i--) {
      days.push({
        date: new Date(currentYear, currentMonth - 1, prevMonth.getDate() - i),
        isCurrentMonth: false,
      })
    }

    // Current month days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({
        date: new Date(currentYear, currentMonth, i),
        isCurrentMonth: true,
      })
    }

    // Next month padding
    const remaining = 42 - days.length
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: new Date(currentYear, currentMonth + 1, i),
        isCurrentMonth: false,
      })
    }

    return days
  }, [currentMonth, currentYear])

  const getMeetingsForDate = (date) => {
    return meetings.filter((meeting) => {
      const meetingDate = new Date(meeting.startTime)
      return (
        meetingDate.getDate() === date.getDate() &&
        meetingDate.getMonth() === date.getMonth() &&
        meetingDate.getFullYear() === date.getFullYear()
      )
    })
  }

  const upcomingMeetings = useMemo(() => {
    const now = new Date()
    return meetings
      .filter((m) => new Date(m.startTime) >= now)
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
      .slice(0, 5)
  }, [meetings])

  const navigateMonth = (direction) => {
    setCurrentDate(
      new Date(currentYear, currentMonth + direction, 1)
    )
  }

  const isToday = (date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    })
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    })
  }

  const getTypeColor = (type) => {
    switch (type) {
      case "demo":
        return "bg-blue-500"
      case "contract":
        return "bg-purple-500"
      case "onboarding":
        return "bg-green-500"
      case "follow-up":
        return "bg-yellow-500"
      default:
        return "bg-gray-500"
    }
  }

  const handleAddMeeting = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const startTime = formData.get("startTime")
    const duration = parseInt(formData.get("duration"))
    const endTime = new Date(new Date(startTime).getTime() + duration * 60000)

    addMeeting({
      title: formData.get("title"),
      leadId: formData.get("leadId"),
      attendees: [],
      startTime: new Date(startTime).toISOString(),
      endTime: endTime.toISOString(),
      type: formData.get("type"),
      location: formData.get("location"),
      notes: formData.get("notes"),
      status: "pending",
    })

    toast.success("Meeting scheduled")
    setIsAddDialogOpen(false)
    e.target.reset()
  }

  const handleDeleteMeeting = (meetingId) => {
    deleteMeeting(meetingId)
    toast.success("Meeting deleted")
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        title="Scheduling"
        actions={
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                New Meeting
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleAddMeeting}>
                <DialogHeader>
                  <DialogTitle>Schedule Meeting</DialogTitle>
                  <DialogDescription>
                    Create a new meeting with a lead.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input id="title" name="title" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="leadId">Lead</Label>
                    <Select name="leadId">
                      <SelectTrigger>
                        <SelectValue placeholder="Select a lead" />
                      </SelectTrigger>
                      <SelectContent>
                        {leads.map((lead) => (
                          <SelectItem key={lead.id} value={lead.id}>
                            {lead.firstName} {lead.lastName} - {lead.company}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="startTime">Date & Time</Label>
                      <Input
                        id="startTime"
                        name="startTime"
                        type="datetime-local"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duration (min)</Label>
                      <Select name="duration" defaultValue="30">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="15">15 minutes</SelectItem>
                          <SelectItem value="30">30 minutes</SelectItem>
                          <SelectItem value="45">45 minutes</SelectItem>
                          <SelectItem value="60">1 hour</SelectItem>
                          <SelectItem value="90">1.5 hours</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="type">Type</Label>
                      <Select name="type" defaultValue="demo">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="demo">Demo</SelectItem>
                          <SelectItem value="contract">Contract</SelectItem>
                          <SelectItem value="onboarding">Onboarding</SelectItem>
                          <SelectItem value="follow-up">Follow Up</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Select name="location" defaultValue="Zoom">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Zoom">Zoom</SelectItem>
                          <SelectItem value="Google Meet">Google Meet</SelectItem>
                          <SelectItem value="In-person">In-person</SelectItem>
                          <SelectItem value="Phone">Phone</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea id="notes" name="notes" rows={2} />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">Schedule Meeting</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <main className="flex-1 p-4 lg:p-6">
        <div className="grid gap-6 lg:grid-cols-4">
          {/* Calendar */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle>
                  {MONTHS[currentMonth]} {currentYear}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => navigateMonth(-1)}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentDate(new Date())}
                  >
                    Today
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => navigateMonth(1)}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Days Header */}
                <div className="grid grid-cols-7 mb-2">
                  {DAYS.map((day) => (
                    <div
                      key={day}
                      className="text-center text-sm font-medium text-muted-foreground py-2"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((day, index) => {
                    const dayMeetings = getMeetingsForDate(day.date)
                    const isSelected =
                      selectedDate &&
                      day.date.toDateString() === selectedDate.toDateString()

                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedDate(day.date)}
                        className={`
                          min-h-[80px] p-1 text-left border rounded-lg transition-all duration-200
                          ${day.isCurrentMonth ? "" : "opacity-40"}
                          ${isToday(day.date) ? "border-primary bg-primary/5" : "border-border"}
                          ${isSelected ? "bg-primary/10 ring-1 ring-primary/20" : "hover:bg-accent hover:shadow-sm"}
                          cursor-pointer
                        `}
                      >
                        <div
                          className={`text-sm font-medium mb-1 ${
                            isToday(day.date)
                              ? "text-primary"
                              : ""
                          }`}
                        >
                          {day.date.getDate()}
                        </div>
                        <div className="space-y-0.5">
                          {dayMeetings.slice(0, 2).map((meeting) => (
                            <div
                              key={meeting.id}
                              className={`text-[10px] px-1 py-0.5 rounded truncate text-white ${getTypeColor(
                                meeting.type
                              )}`}
                            >
                              {formatTime(meeting.startTime)}
                            </div>
                          ))}
                          {dayMeetings.length > 2 && (
                            <div className="text-[10px] text-muted-foreground px-1">
                              +{dayMeetings.length - 2} more
                            </div>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Selected Date Meetings */}
            {selectedDate && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {getMeetingsForDate(selectedDate).map((meeting) => {
                      const lead = meeting.leadId
                        ? getLeadById(meeting.leadId)
                        : null

                      return (
                        <div
                          key={meeting.id}
                          className="flex items-start gap-3 p-3 border rounded-lg"
                        >
                          <div
                            className={`w-1 h-full min-h-[60px] rounded-full ${getTypeColor(
                              meeting.type
                            )}`}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium">{meeting.title}</p>
                                <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {formatTime(meeting.startTime)} -{" "}
                                    {formatTime(meeting.endTime)}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {meeting.location}
                                  </div>
                                </div>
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
                                  {lead && (
                                    <DropdownMenuItem asChild>
                                      <Link href={`/leads/${lead.id}`}>
                                        <ExternalLink className="h-4 w-4 mr-2" />
                                        View Lead
                                      </Link>
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    className="text-destructive"
                                    onClick={() => handleDeleteMeeting(meeting.id)}
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Cancel
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                            {lead && (
                              <Link
                                href={`/leads/${lead.id}`}
                                className="flex items-center gap-2 mt-2 text-sm hover:underline"
                              >
                                <Avatar className="h-5 w-5">
                                  <AvatarFallback className="text-[10px]">
                                    {lead.firstName[0]}
                                    {lead.lastName[0]}
                                  </AvatarFallback>
                                </Avatar>
                                {lead.firstName} {lead.lastName}
                              </Link>
                            )}
                          </div>
                        </div>
                      )
                    })}
                    {getMeetingsForDate(selectedDate).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No meetings scheduled for this day
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Upcoming Meetings Sidebar */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Upcoming Meetings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {upcomingMeetings.map((meeting) => {
                  const lead = meeting.leadId
                    ? getLeadById(meeting.leadId)
                    : null

                  return (
                    <div key={meeting.id} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`h-2 w-2 rounded-full ${getTypeColor(
                            meeting.type
                          )}`}
                        />
                        <span className="text-sm font-medium truncate">
                          {meeting.title}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground space-y-1 pl-4">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(meeting.startTime)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatTime(meeting.startTime)}
                        </div>
                        {lead && (
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {lead.firstName} {lead.lastName}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
                {upcomingMeetings.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No upcoming meetings
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}