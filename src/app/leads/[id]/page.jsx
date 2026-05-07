"use client";
import React, { useState } from 'react';
import { leads, messages as mockMessages, notes as mockNotes, tasks as mockTasks, bookings as mockBookings, activityLog as mockActivity, currentUser } from '@/lib/mock-data';
import { notFound } from 'next/navigation';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { StatusTagBadge, PipelineStageBadge, DncWarningBanner, ReviewRequiredBanner, AiHandlingBanner } from '@/components/shared';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Copy, MapPin, Building, Phone, Mail, Check, CheckCheck, Clock, Send, Bot } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function LeadProfilePage({ params }) {
  const { id } = params;
  const lead = leads.find(l => l.id === id);
  
  const [aiHandling, setAiHandling] = useState(lead?.ai_handling || false);
  const [needsReview, setNeedsReview] = useState(lead?.needs_human_review || false);
  const [replyText, setReplyText] = useState('');
  const [replySubject, setReplySubject] = useState('');
  const [copiedField, setCopiedField] = useState(null);

  if (!lead) return notFound();

  const messages = mockMessages[id] || [];
  const notes = mockNotes[id] || [];
  const tasks = mockTasks.filter(t => t.lead_id === id);
  const bookings = mockBookings.filter(b => b.lead_id === id);
  const activities = mockActivity[id] || [];

  const handleTakeOver = () => {
    setAiHandling(false);
    setNeedsReview(false);
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* LEFT COLUMN: Main Content */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Banners */}
        {lead.dnc_flag && <DncWarningBanner />}
        {needsReview && <ReviewRequiredBanner onTakeOver={handleTakeOver} />}

        {/* Lead Header */}
        <div>
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-2">{lead.full_name}</h1>
              <div className="flex items-center text-muted-foreground gap-2 mb-4">
                <MapPin className="h-4 w-4" />
                {lead.property_address}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <PipelineStageBadge stage={lead.pipeline_stage} />
                <StatusTagBadge status={lead.status_tag} />
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-muted text-muted-foreground border">{lead.lead_type}</span>
                {lead.skip_traced && <span className="px-2 py-0.5 rounded text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">Skip Traced</span>}
              </div>
            </div>
            <div className="text-sm text-muted-foreground bg-muted/40 p-3 rounded-lg border">
              <div className="font-semibold text-foreground mb-1">Assignment</div>
              <div>Agent: Alice Chen</div>
              <div>Territory: Downtown LA</div>
              <div className="mt-2 text-xs">Created: {formatDateTime(lead.created_at)}</div>
            </div>
          </div>
        </div>

        {/* BatchData Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Building className="h-4 w-4" /> Property Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Type</span>
                <span className="font-medium">{lead.property?.type || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span>AVM Value</span>
                <span className="font-medium">{formatCurrency(lead.property?.market_value)}</span>
              </div>
              <div className="flex justify-between">
                <span>LTV Ratio</span>
                <span className="font-medium">{lead.property?.ltv_ratio}%</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                💰 Financial Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Equity</span>
                  <span className="font-bold text-emerald-600">{lead.property?.equity_pct}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${lead.property?.equity_pct || 0}%` }}></div>
                </div>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Loan Amt</span>
                  <span className="font-medium">{formatCurrency(lead.property?.loan_amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Equity Amt</span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(lead.property?.equity_amount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={lead.foreclosure?.auction_date ? "border-rose-500/30" : ""}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                ⚖️ Foreclosure Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span>Status</span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-rose-500/10 text-rose-600">{lead.foreclosure?.mortgage_status || 'N/A'}</span>
              </div>
              <div>
                <span className="block text-muted-foreground mb-1">Auction Date</span>
                <span className="font-semibold text-foreground">
                  {lead.foreclosure?.auction_date ? formatDateTime(lead.foreclosure.auction_date) : 'Not Scheduled'}
                </span>
              </div>
              {lead.foreclosure?.trustee_name && (
                <div className="pt-2 border-t text-xs">
                  <span className="text-muted-foreground block">Trustee</span>
                  <span className="font-medium block">{lead.foreclosure.trustee_name}</span>
                  <span className="text-muted-foreground">{lead.foreclosure.trustee_phone}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Message Thread */}
        <Card className="flex flex-col h-[600px]">
          <CardHeader className="border-b bg-muted/30 py-3">
            <CardTitle className="text-base flex items-center justify-between">
              Communication
              {aiHandling && <span className="bg-blue-500/10 text-blue-600 border border-blue-500/20 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1"><Bot className="h-3 w-3" /> AI Active</span>}
            </CardTitle>
          </CardHeader>
          
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-6">
              {aiHandling && <AiHandlingBanner onTakeOver={handleTakeOver} />}
              
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col max-w-[85%] ${msg.direction === 'out' ? 'ml-auto' : 'mr-auto'}`}>
                  <div className={`p-4 rounded-xl relative group ${
                    msg.direction === 'out' 
                      ? 'bg-brand-blue text-white rounded-tr-sm' 
                      : 'bg-muted border rounded-tl-sm'
                  }`}>
                    {msg.sent_by === 'ai_sdr' && msg.direction === 'out' && (
                      <div className="absolute -top-2.5 -left-2.5 bg-background border px-1.5 py-0.5 rounded text-[10px] font-bold text-blue-600 flex items-center gap-1 shadow-sm">
                        <Bot className="h-3 w-3" /> AI
                      </div>
                    )}
                    
                    <div className={`text-xs font-medium mb-1 ${msg.direction === 'out' ? 'text-blue-100' : 'text-muted-foreground'} flex justify-between items-center`}>
                      <span>{msg.subject}</span>
                      {msg.classification && (
                         <span className="bg-background border text-foreground px-1.5 py-0.5 rounded text-[10px] ml-2">
                           Classified: {msg.classification}
                         </span>
                      )}
                    </div>
                    <div className="text-sm whitespace-pre-wrap">{msg.body}</div>
                  </div>
                  <div className={`text-[10px] text-muted-foreground mt-1 flex items-center gap-1 ${msg.direction === 'out' ? 'justify-end' : 'justify-start'}`}>
                    {formatDateTime(msg.created_at)}
                    {msg.direction === 'out' && (
                      <span className="ml-1" title={msg.delivery_status}>
                        {msg.delivery_status === 'opened' ? <CheckCheck className="h-3 w-3 text-blue-500" /> : <Check className="h-3 w-3" />}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {messages.length === 0 && (
                <div className="text-center text-muted-foreground text-sm py-10">No messages yet.</div>
              )}
            </div>
          </ScrollArea>
          
          <CardContent className="p-4 border-t bg-muted/10">
            <div className="space-y-3">
              <Input 
                placeholder="Subject" 
                value={replySubject} 
                onChange={e => setReplySubject(e.target.value)} 
                className="bg-background"
                disabled={aiHandling}
              />
              <Textarea 
                placeholder={aiHandling ? "Take over thread to reply..." : "Type your message..."}
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                className="resize-none bg-background"
                disabled={aiHandling}
              />
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground">Responses will be sent via Email.</span>
                <Button disabled={aiHandling || !replyText.trim()}>
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
      </div>

      {/* RIGHT COLUMN: Sidebar Tools */}
      <div className="space-y-6">
        
        {/* Status Actions */}
        <Card>
          <CardHeader className="py-4 border-b">
            <CardTitle className="text-base">Lead Status</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <Select defaultValue={lead.status_tag || 'unclassified'}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unclassified">Unclassified</SelectItem>
                <SelectItem value="hot">🔥 Hot</SelectItem>
                <SelectItem value="warm">🌡️ Warm</SelectItem>
                <SelectItem value="not_ready">⏸️ Not Ready</SelectItem>
                <SelectItem value="dormant">💤 Dormant</SelectItem>
              </SelectContent>
            </Select>
            {lead.pipeline_stage === 'booked' && (
              <Button className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700">
                Mark as Closed
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Contact Info */}
        <Card>
          <CardHeader className="py-4 border-b">
            <CardTitle className="text-base">Contact Info</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3 text-sm">
            <div className="flex items-center justify-between group">
              <div className="flex items-center gap-3">
                <div className="bg-muted p-2 rounded-full"><Phone className="h-4 w-4 text-muted-foreground" /></div>
                <span className="font-medium">{lead.phone}</span>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => copyToClipboard(lead.phone, 'phone')}>
                {copiedField === 'phone' ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <div className="flex items-center justify-between group">
              <div className="flex items-center gap-3">
                <div className="bg-muted p-2 rounded-full"><Mail className="h-4 w-4 text-muted-foreground" /></div>
                <span className="font-medium truncate max-w-[150px]" title={lead.email}>{lead.email}</span>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => copyToClipboard(lead.email, 'email')}>
                {copiedField === 'email' ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card>
          <CardHeader className="py-4 border-b">
            <CardTitle className="text-base">Internal Notes</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="p-4 space-y-4 max-h-48 overflow-y-auto scrollbar-thin">
              {notes.map(note => (
                <div key={note.id} className="text-sm border-l-2 border-primary/40 pl-3 py-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold text-xs">{note.author_name}</span>
                    <span className="text-[10px] text-muted-foreground">{formatDateTime(note.created_at)}</span>
                  </div>
                  <p className="text-muted-foreground whitespace-pre-wrap">{note.content}</p>
                </div>
              ))}
            </div>
            <div className="p-4 border-t bg-muted/20 space-y-3">
              <Textarea placeholder="Add a note..." className="min-h-[60px] resize-none bg-background text-sm" />
              <Button size="sm" className="w-full">Add Note</Button>
            </div>
          </CardContent>
        </Card>

        {/* Tasks */}
        <Card>
          <CardHeader className="py-4 border-b flex flex-row items-center justify-between">
            <CardTitle className="text-base">Tasks</CardTitle>
            <Button variant="outline" size="sm" className="h-7 px-2 text-xs">New Task</Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {tasks.length > 0 ? tasks.map(task => (
                <div key={task.id} className="p-4 text-sm flex gap-3">
                  <div className="mt-0.5 shrink-0">
                    <div className="w-3 h-3 rounded-full border-2 border-primary"></div>
                  </div>
                  <div className="space-y-1 w-full">
                    <div className="font-medium flex justify-between">
                      {task.title}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground gap-2">
                       <Clock className="h-3 w-3" /> Due {formatDateTime(task.due_date)}
                    </div>
                  </div>
                </div>
              )) : (
                <div className="p-6 text-center text-muted-foreground text-sm">No tasks assigned.</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Activity Timeline */}
        <Card>
          <CardHeader className="py-4 border-b">
            <CardTitle className="text-base">Activity Timeline</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="p-4 space-y-6 max-h-80 overflow-y-auto scrollbar-thin">
              {activities.map((act, i) => (
                <div key={act.id} className="relative flex gap-4">
                  {i !== activities.length - 1 && (
                    <div className="absolute left-3.5 top-8 bottom-[-24px] w-0.5 bg-border"></div>
                  )}
                  <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-background">
                    {act.actor === 'ai_sdr' ? '🤖' : act.actor === 'system' ? '💻' : '👤'}
                  </div>
                  <div className="flex flex-col pt-1.5">
                    <span className="text-sm font-medium">{act.description}</span>
                    <span className="text-xs text-muted-foreground">{formatDateTime(act.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
