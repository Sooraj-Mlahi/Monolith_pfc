"use client";
import React, { useState } from 'react';
import { leads as mockLeads, messages as mockMessages } from '@/lib/mock-data';
import { Input } from '@/components/ui/input';
import { Search, Bot, MoreHorizontal } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

export default function InboxPage() {
  const [selectedLeadId, setSelectedLeadId] = useState(mockLeads[0].id);
  const [searchQuery, setSearchQuery] = useState('');

  // Sort leads by latest message
  // In a real app, this would be driven by the backend
  const inboxLeads = mockLeads.filter(l => Object.keys(mockMessages).includes(l.id));

  const filteredLeads = inboxLeads.filter(lead => 
    lead.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-8rem)] -mt-2 -mx-4 sm:-mx-6 lg:-mx-8 border-y md:border-y-0">
      
      {/* Left Panel: Conversation List */}
      <div className={`w-full md:w-80 lg:w-96 border-r flex flex-col bg-card ${selectedLeadId && 'hidden md:flex'}`}>
        <div className="p-4 border-b">
          <h1 className="text-xl font-bold mb-4">Inbox</h1>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Search conversations..." 
              className="pl-8 bg-background" 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {filteredLeads.map((lead) => {
            const msgs = mockMessages[lead.id];
            const latestMsg = msgs ? msgs[msgs.length - 1] : null;
            const isSelected = selectedLeadId === lead.id;

            return (
              <div 
                key={lead.id} 
                onClick={() => setSelectedLeadId(lead.id)}
                className={`p-4 border-b cursor-pointer transition-colors ${isSelected ? 'bg-primary/5 border-l-4 border-l-primary/50' : 'hover:bg-muted/50 border-l-4 border-l-transparent'}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-semibold text-sm line-clamp-1">{lead.full_name}</h4>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                    {latestMsg ? formatDateTime(latestMsg.created_at).split(',')[0] : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-muted-foreground line-clamp-1 pr-2">
                    {latestMsg ? latestMsg.body : 'No messages'}
                  </p>
                  {lead.ai_handling && (
                    <span className="shrink-0 bg-blue-500/10 text-blue-600 border border-blue-500/20 px-1 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                      <Bot className="h-3 w-3" /> Handling
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Panel: Thread (Placeholder since we reuse Lead Profile message thread logic) */}
      <div className={`flex-1 flex flex-col bg-muted/20 ${!selectedLeadId && 'hidden md:flex'}`}>
        {selectedLeadId ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
             <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
               <Bot className="h-8 w-8 text-primary/40"/>
             </div>
             <p>This is a simplified Inbox view.</p>
             <p className="text-sm">In the full app, the MessageThread from Module 1 would render here.</p>
             <button onClick={() => window.location.href = `/leads/${selectedLeadId}`} className="mt-4 text-primary underline text-sm">
                Go to full Lead Profile
             </button>
             <button onClick={() => setSelectedLeadId(null)} className="mt-4 md:hidden text-primary underline text-sm">
                Back to List
             </button>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            Select a conversation
          </div>
        )}
      </div>

    </div>
  );
}
