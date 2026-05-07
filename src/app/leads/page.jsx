"use client";
import React, { useState } from 'react';
import { leads } from '@/lib/mock-data';
import { StatusTagBadge, PipelineStageBadge } from '@/components/shared';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatDateTime, daysAgo, daysFromNow } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';

export default function LeadsPage() {
  const router = useRouter();
  const { isAdmin } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filter logic
  const filteredLeads = leads.filter(lead => 
    lead.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    lead.property_address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Leads</h1>
        
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Search leads, addresses..." 
              className="pl-8 bg-background" 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0" title="Filters">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="border rounded-xl bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-muted/50 text-muted-foreground border-b">
              <tr>
                <th className="px-4 py-3 font-medium">Lead details</th>
                <th className="px-4 py-3 font-medium">Stage & Status</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell">Contact Activity</th>
                <th className="px-4 py-3 font-medium hidden lg:table-cell">Property & Auction</th>
                {isAdmin && <th className="px-4 py-3 font-medium hidden xl:table-cell">Assignment</th>}
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredLeads.map((lead) => {
                const auctionDays = lead.foreclosure?.auction_date ? daysFromNow(lead.foreclosure.auction_date) : null;
                
                return (
                  <tr 
                    key={lead.id} 
                    onClick={() => router.push(`/leads/${lead.id}`)}
                    className="hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-semibold text-foreground flex items-center gap-2">
                        {lead.full_name}
                        {lead.dnc_flag && <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-destructive/10 text-destructive border border-destructive/20">DNC</span>}
                        {lead.needs_human_review && <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">Review</span>}
                      </div>
                      <div className="text-xs text-muted-foreground truncate max-w-[200px] mt-0.5" title={lead.property_address}>
                        {lead.property_address}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex flex-col gap-1.5 items-start">
                        <PipelineStageBadge stage={lead.pipeline_stage} />
                        <StatusTagBadge status={lead.status_tag} />
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap hidden md:table-cell">
                      <div className="text-foreground">
                        {lead.last_contact_at ? formatDateTime(lead.last_contact_at) : 'Never contacted'}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {lead.last_contact_at ? `${daysAgo(lead.last_contact_at)} days ago` : 'No history'}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap hidden lg:table-cell">
                      <div className="text-foreground flex items-center gap-2">
                        {lead.foreclosure?.auction_date ? formatDateTime(lead.foreclosure.auction_date) : 'No auction'}
                        {auctionDays !== null && auctionDays <= 30 && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-rose-500 text-white animate-pulse">
                            {auctionDays}d Left
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        LTV: {lead.property?.ltv_ratio}% ({lead.foreclosure?.mortgage_status || 'N/A'})
                      </div>
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3 whitespace-nowrap hidden xl:table-cell">
                         <div className="text-foreground">{lead.assigned_agent_id ? 'Alice Chen' : 'Unassigned'}</div>
                      </td>
                    )}
                  </tr>
                );
              })}
              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                    No leads found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination placeholder */}
        <div className="flex items-center justify-between px-4 py-3 border-t bg-muted/20">
          <div className="text-sm text-muted-foreground">
            Showing <span className="font-medium text-foreground">{filteredLeads.length}</span> results
          </div>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled className="h-8 w-8 p-0"><ChevronLeft className="h-4 w-4"/></Button>
            <Button variant="outline" size="sm" disabled className="h-8 w-8 p-0"><ChevronRight className="h-4 w-4"/></Button>
          </div>
        </div>
      </div>
    </div>
  );
}
