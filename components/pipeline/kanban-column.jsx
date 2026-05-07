"use client"

import { useDroppable } from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { KanbanCard } from "./kanban-card"

export function KanbanColumn({ stage, leads }) {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.id,
  })

  const totalValue = leads.reduce((sum, lead) => sum + (lead.value || 0), 0)

  const formatValue = (value) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`
    }
    return `$${value}`
  }

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col w-[85vw] sm:w-72 min-w-[85vw] sm:min-w-72 shrink-0 snap-center bg-muted/30 rounded-lg",
        isOver && "ring-2 ring-primary ring-offset-2"
      )}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between p-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className={cn("h-3 w-3 rounded-full", stage.color)} />
          <h3 className="font-medium text-sm">{stage.name}</h3>
          <Badge variant="secondary" className="h-5 px-1.5 text-xs">
            {leads.length}
          </Badge>
        </div>
        <span className="text-xs text-muted-foreground font-medium">
          {formatValue(totalValue)}
        </span>
      </div>

      {/* Cards Container */}
      <div className="flex-1 p-2 space-y-2 overflow-y-auto max-h-[calc(100vh-16rem)]">
        <SortableContext
          items={leads.map((l) => l.id)}
          strategy={verticalListSortingStrategy}
        >
          {leads.map((lead) => (
            <KanbanCard key={lead.id} lead={lead} />
          ))}
        </SortableContext>

        {leads.length === 0 && (
          <div className="flex items-center justify-center h-24 text-sm text-muted-foreground border-2 border-dashed border-border rounded-lg">
            Drop leads here
          </div>
        )}
      </div>
    </div>
  )
}
