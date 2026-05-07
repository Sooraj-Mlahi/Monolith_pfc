"use client";
import React, { useState } from 'react';
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors 
} from '@dnd-kit/core';
import { 
  SortableContext, 
  arrayMove, 
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { leads as initialLeads } from '@/lib/mock-data';
import { StatusTagBadge, PipelineStageBadge } from '@/components/shared';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { daysFromNow } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export default function PipelinePage() {
  const [activeId, setActiveId] = useState(null);
  const [leads, setLeads] = useState(initialLeads);
  const [searchQuery, setSearchQuery] = useState('');

  const STAGES = [
    { id: 'new', title: 'New' },
    { id: 'contacted', title: 'Contacted' },
    { id: 'warm', title: 'Warm' },
    { id: 'hot', title: 'Hot' },
    { id: 'booked', title: 'Booked' },
    { id: 'closed', title: 'Closed' }
  ];

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const filteredLeads = leads.filter(lead => 
    lead.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    lead.property_address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over) return;
    
    const activeId = active.id;
    const overId = over.id;
    
    if (activeId === overId) return;

    const isActiveALead = active.data.current?.type === 'Lead';
    const isOverALead = over.data.current?.type === 'Lead';
    const isOverAColumn = over.data.current?.type === 'Column';

    if (!isActiveALead) return;

    // Dropping a lead over another lead
    if (isActiveALead && isOverALead) {
      setLeads((leads) => {
        const activeIndex = leads.findIndex((t) => t.id === activeId);
        const overIndex = leads.findIndex((t) => t.id === overId);

        if (leads[activeIndex].pipeline_stage !== leads[overIndex].pipeline_stage) {
          const newLeads = [...leads];
          newLeads[activeIndex].pipeline_stage = leads[overIndex].pipeline_stage;
          return arrayMove(newLeads, activeIndex, overIndex - 1);
        }

        return arrayMove(leads, activeIndex, overIndex);
      });
    }

    // Dropping a lead over an empty column
    if (isActiveALead && isOverAColumn) {
      setLeads((leads) => {
        const activeIndex = leads.findIndex((t) => t.id === activeId);
        const newLeads = [...leads];
        newLeads[activeIndex].pipeline_stage = overId;
        return arrayMove(newLeads, activeIndex, activeIndex);
      });
    }
  };

  const handleDragEnd = (event) => {
    setActiveId(null);
  };

  const activeLead = activeId ? leads.find(l => l.id === activeId) : null;

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Pipeline</h1>
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search leads..." 
            className="pl-8" 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 h-[calc(100vh-14rem)]">
        <DndContext 
          sensors={sensors} 
          collisionDetection={closestCorners} 
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          {STAGES.map(stage => {
            const stageLeads = filteredLeads.filter(l => l.pipeline_stage === stage.id);
            return (
              <Column key={stage.id} stage={stage} leads={stageLeads} />
            );
          })}
          
          <DragOverlay>
            {activeLead ? <LeadCard lead={activeLead} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}

function Column({ stage, leads }) {
  const { setNodeRef } = useSortable({
    id: stage.id,
    data: { type: 'Column', stage }
  });

  return (
    <div className="flex flex-col flex-shrink-0 w-80 bg-muted/50 rounded-xl rounded-b-none border">
      <div className="p-3 border-b bg-muted/80 flex items-center justify-between rounded-t-xl">
        <h3 className="font-semibold text-sm uppercase tracking-wider">{stage.title}</h3>
        <span className="bg-background text-xs font-semibold px-2 py-1 rounded-full text-muted-foreground border">
          {leads.length}
        </span>
      </div>
      <div ref={setNodeRef} className="flex-1 p-2 overflow-y-auto space-y-2 scrollbar-thin rounded-b-xl border-x border-b border-transparent">
        <SortableContext items={leads.map(l => l.id)} strategy={verticalListSortingStrategy}>
          {leads.map(lead => (
            <SortableLeadCard key={lead.id} lead={lead} />
          ))}
        </SortableContext>
        {leads.length === 0 && (
          <div className="h-full flex items-center justify-center text-sm text-muted-foreground/50 border-2 border-dashed border-muted-foreground/20 rounded-lg p-4">
            Drop leads here
          </div>
        )}
      </div>
    </div>
  );
}

function SortableLeadCard({ lead }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: lead.id,
    data: { type: 'Lead', lead }
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div ref={setNodeRef} style={style} className="h-32 border-2 border-primary border-dashed rounded-lg bg-primary/5" />
    );
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <LeadCard lead={lead} />
    </div>
  );
}

function LeadCard({ lead, isOverlay }) {
  const router = useRouter();
  const auctionDays = lead.foreclosure?.auction_date ? daysFromNow(lead.foreclosure.auction_date) : null;

  return (
    <Card 
      className={`cursor-grab active:cursor-grabbing hover:border-primary/50 transition-colors ${isOverlay ? 'shadow-2xl rotate-2 scale-105' : 'shadow-sm'}`}
      onClick={() => router.push(`/leads/${lead.id}`)}
      onPointerDown={(e) => {
          // If clicked on an interactive element, prevent drag
          if (e.target.closest('button') || e.target.closest('a')) {
              e.stopPropagation();
          }
      }}
    >
      <div className="p-3 space-y-3 pointer-events-none">
        <div>
          <h4 className="font-bold text-sm line-clamp-1">{lead.full_name}</h4>
          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5" title={lead.property_address}>{lead.property_address}</p>
        </div>
        
        <div className="flex flex-wrap gap-1.5">
          <StatusTagBadge status={lead.status_tag} />
          {lead.dnc_flag && (
            <span className="inline-flex items-center rounded-full bg-red-600/15 text-red-600 border border-transparent px-2.5 py-0.5 text-xs font-semibold">
              ⛔ DNC
            </span>
          )}
          {auctionDays !== null && auctionDays <= 30 && (
            <span className="inline-flex items-center rounded-full bg-rose-500 text-white px-2.5 py-0.5 text-xs font-bold animate-pulse">
              ⏰ {auctionDays}d
            </span>
          )}
        </div>
        
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t mt-1">
          <span>{daysFromNow(lead.stage_changed_at) * -1 || 0}d in stage</span>
          {lead.needs_human_review && (
            <span className="text-amber-600 font-medium">Review needed</span>
          )}
        </div>
      </div>
    </Card>
  );
}
