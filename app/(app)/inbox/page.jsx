"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import {
  Search, Mail, MessageSquare, Phone, Send, Inbox,
  Star, Archive, MoreHorizontal, Reply, Trash2, ChevronLeft,
  Bot, ShieldAlert, ShieldCheck, ShieldOff, PauseCircle, PlayCircle,
} from "lucide-react"
import { useData } from "@/contexts/data-context"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"

// Derive AI confidence from message properties (proxy until backend sends real score)
function getAiConfidence(message) {
  if (message.direction !== "inbound" || message.senderId !== null) return null
  const len = (message.content || "").length
  if (len > 120) return "high"
  if (len > 60) return "medium"
  return "low"
}

const CONFIDENCE_CONFIG = {
  high: {
    label: "High Confidence",
    color: "bg-green-500/10 text-green-600 border-green-200",
    dot: "bg-green-500",
  },
  medium: {
    label: "Medium Confidence",
    color: "bg-amber-500/10 text-amber-600 border-amber-200",
    dot: "bg-amber-500",
  },
  low: {
    label: "Low Confidence",
    color: "bg-red-500/10 text-red-600 border-red-200",
    dot: "bg-red-500",
  },
}

export default function InboxPage() {
  const { threads, messages, leads, getLeadById, addMessage } = useData()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedThread, setSelectedThread] = useState(null)
  const [activeTab, setActiveTab] = useState("all")
  const [replyText, setReplyText] = useState("")
  // Per-thread AI paused state: Map of threadId -> boolean
  const [aiPausedMap, setAiPausedMap] = useState({})

  const enrichedThreads = useMemo(() => {
    return threads.map((thread) => {
      const lead = getLeadById(thread.leadId)
      const threadMessages = messages.filter((m) => m.threadId === thread.id)
      const lastMessage = threadMessages[threadMessages.length - 1]
      return { ...thread, lead, messages: threadMessages, lastMessage }
    })
  }, [threads, messages, getLeadById])

  const filteredThreads = useMemo(() => {
    let result = [...enrichedThreads]
    if (activeTab === "unread") result = result.filter((t) => t.unreadCount > 0)
    else if (activeTab === "email") result = result.filter((t) => t.channel === "email")
    else if (activeTab === "sms") result = result.filter((t) => t.channel === "sms")
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (t) =>
          t.subject?.toLowerCase().includes(query) ||
          t.lead?.firstName?.toLowerCase().includes(query) ||
          t.lead?.lastName?.toLowerCase().includes(query) ||
          t.lead?.company?.toLowerCase().includes(query)
      )
    }
    result.sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt))
    return result
  }, [enrichedThreads, searchQuery, activeTab])

  const currentThread = selectedThread
    ? enrichedThreads.find((t) => t.id === selectedThread)
    : null

  const isAiPaused = currentThread ? !!aiPausedMap[currentThread.id] : false

  const toggleAiPause = () => {
    if (!currentThread) return
    const next = !isAiPaused
    setAiPausedMap((prev) => ({ ...prev, [currentThread.id]: next }))
    toast(next ? "AI responses paused for this conversation" : "AI responses resumed", {
      icon: next ? "⏸️" : "▶️",
    })
  }

  const getInitials = (firstName, lastName) =>
    `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase()

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24))
    if (diffDays === 0) return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    if (diffDays === 1) return "Yesterday"
    if (diffDays < 7) return date.toLocaleDateString("en-US", { weekday: "short" })
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  const formatDateTime = (dateString) =>
    new Date(dateString).toLocaleString("en-US", {
      year: "numeric", month: "short", day: "numeric",
      hour: "numeric", minute: "2-digit",
    })

  const getChannelIcon = (channel) => {
    if (channel === "sms") return MessageSquare
    if (channel === "call") return Phone
    return Mail
  }

  const handleSendReply = () => {
    if (!replyText.trim() || !currentThread) return
    addMessage({
      threadId: currentThread.id,
      leadId: currentThread.leadId,
      channel: currentThread.channel,
      direction: "outbound",
      subject: currentThread.subject ? `Re: ${currentThread.subject}` : null,
      content: replyText,
      senderId: "user-1",
      status: "sent",
    })
    setReplyText("")
    toast.success("Message sent")
  }

  const unreadCount = enrichedThreads.reduce((sum, t) => sum + t.unreadCount, 0)

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="Inbox" />

      <main className="flex-1 flex overflow-hidden pb-16 lg:pb-0">
        {/* Thread List */}
        <div className={`w-full lg:w-96 border-r border-border flex flex-col ${selectedThread ? "hidden lg:flex" : "flex"}`}>
          <div className="p-4 border-b border-border space-y-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full">
                <TabsTrigger value="all" className="flex-1">All</TabsTrigger>
                <TabsTrigger value="unread" className="flex-1">
                  Unread
                  {unreadCount > 0 && (
                    <Badge variant="destructive" className="ml-1.5 h-5 px-1.5">{unreadCount}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="email" className="flex-1">Email</TabsTrigger>
                <TabsTrigger value="sms" className="flex-1">SMS</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <ScrollArea className="flex-1">
            <div className="divide-y divide-border">
              {filteredThreads.map((thread) => {
                const ChannelIcon = getChannelIcon(thread.channel)
                const isSelected = selectedThread === thread.id
                const threadPaused = !!aiPausedMap[thread.id]

                return (
                  <button
                    key={thread.id}
                    onClick={() => setSelectedThread(thread.id)}
                    className={`w-full p-4 text-left hover:bg-muted/50 transition-colors ${isSelected ? "bg-muted" : ""} ${thread.unreadCount > 0 ? "bg-primary/5" : ""}`}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10 shrink-0">
                        <AvatarFallback>
                          {thread.lead
                            ? getInitials(thread.lead.firstName, thread.lead.lastName)
                            : "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-medium truncate ${thread.unreadCount > 0 ? "font-semibold" : ""}`}>
                            {thread.lead
                              ? `${thread.lead.firstName} ${thread.lead.lastName}`
                              : "Unknown"}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {threadPaused && (
                              <PauseCircle className="h-3 w-3 text-amber-500" title="AI Paused" />
                            )}
                            <span className="text-xs text-muted-foreground">
                              {formatTime(thread.lastMessageAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <ChannelIcon className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground truncate">
                            {thread.subject || thread.lastMessage?.content?.slice(0, 50)}
                          </span>
                        </div>
                        {thread.lead && (
                          <p className="text-xs text-muted-foreground mt-1 truncate">{thread.lead.company}</p>
                        )}
                      </div>
                      {thread.unreadCount > 0 && (
                        <Badge variant="default" className="h-5 min-w-5 px-1.5 shrink-0">
                          {thread.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </button>
                )
              })}

              {filteredThreads.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                  <Inbox className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No messages found</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Message View */}
        <div className={`flex-1 flex flex-col ${selectedThread ? "flex" : "hidden lg:flex"}`}>
          {currentThread ? (
            <>
              {/* Thread Header */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 p-4 border-b border-border">
                <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSelectedThread(null)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Avatar className="h-10 w-10">
                  <AvatarFallback>
                    {currentThread.lead
                      ? getInitials(currentThread.lead.firstName, currentThread.lead.lastName)
                      : "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold">
                    {currentThread.lead
                      ? `${currentThread.lead.firstName} ${currentThread.lead.lastName}`
                      : "Unknown"}
                  </h2>
                  <p className="text-sm text-muted-foreground truncate">
                    {currentThread.subject || currentThread.lead?.email}
                  </p>
                </div>

                {/* AI Pause Toggle */}
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors ${isAiPaused ? "bg-amber-500/10 border-amber-300" : "bg-green-500/10 border-green-300"}`}>
                  {isAiPaused
                    ? <PauseCircle className="h-4 w-4 text-amber-500" />
                    : <Bot className="h-4 w-4 text-green-500" />
                  }
                  <Label
                    htmlFor={`ai-toggle-${currentThread.id}`}
                    className={`text-xs font-medium cursor-pointer select-none ${isAiPaused ? "text-amber-600" : "text-green-600"}`}
                  >
                    {isAiPaused ? "AI Paused" : "AI Active"}
                  </Label>
                  <Switch
                    id={`ai-toggle-${currentThread.id}`}
                    checked={!isAiPaused}
                    onCheckedChange={toggleAiPause}
                    className="scale-75"
                  />
                </div>

                <div className="flex items-center gap-2">
                  {currentThread.lead && (
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/leads/${currentThread.lead.id}`}>View Profile</Link>
                    </Button>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem><Star className="h-4 w-4 mr-2" />Star</DropdownMenuItem>
                      <DropdownMenuItem><Archive className="h-4 w-4 mr-2" />Archive</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* AI Paused Banner */}
              {isAiPaused && (
                <div className="flex items-center gap-3 px-4 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-700 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-400">
                  <PauseCircle className="h-4 w-4 shrink-0" />
                  <p className="text-sm font-medium">
                    Manual mode active — AI responses are paused for this conversation. You are now the sole responder.
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto text-amber-600 hover:text-amber-700 hover:bg-amber-100 dark:text-amber-400"
                    onClick={toggleAiPause}
                  >
                    <PlayCircle className="h-4 w-4 mr-1" />Resume AI
                  </Button>
                </div>
              )}

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4 max-w-3xl mx-auto">
                  {currentThread.messages.map((message) => {
                    const confidence = getAiConfidence(message)
                    const confConfig = confidence ? CONFIDENCE_CONFIG[confidence] : null

                    return (
                      <div
                        key={message.id}
                        className={`flex ${message.direction === "outbound" ? "justify-end" : "justify-start"}`}
                      >
                        <div className={`max-w-[80%] space-y-1.5`}>
                          <div
                            className={`${
                              message.direction === "outbound"
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                            } rounded-lg p-4`}
                          >
                            {message.subject && (
                              <p className="font-medium mb-2">{message.subject}</p>
                            )}
                            <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                            <p className={`text-xs mt-2 ${message.direction === "outbound" ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                              {formatDateTime(message.createdAt)}
                            </p>
                          </div>

                          {/* AI Confidence Badge (inbound only) */}
                          {confConfig && (
                            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md border w-fit text-xs font-medium ${confConfig.color}`}>
                              <Bot className="h-3 w-3" />
                              <span className={`h-1.5 w-1.5 rounded-full ${confConfig.dot}`} />
                              {confConfig.label}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>

              {/* Reply Box */}
              <div className="p-4 border-t border-border">
                <div className="max-w-3xl mx-auto space-y-3">
                  <Textarea
                    placeholder={`Reply to ${currentThread.lead?.firstName || "this thread"}...`}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={3}
                  />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {currentThread.channel === "email" ? "Email" : "SMS"}
                      </Badge>
                      {isAiPaused && (
                        <Badge variant="outline" className="text-xs text-amber-600 border-amber-300 bg-amber-50 dark:bg-amber-950/20">
                          <PauseCircle className="h-3 w-3 mr-1" />Manual Mode
                        </Badge>
                      )}
                    </div>
                    <Button onClick={handleSendReply} disabled={!replyText.trim()}>
                      <Send className="h-4 w-4 mr-2" />Send
                    </Button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Select a conversation to view</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
