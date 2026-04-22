"use client"

import { useState } from "react"
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { useData } from "@/contexts/data-context"
import { KanbanColumn } from "./kanban-column"
import { KanbanCard } from "./kanban-card"
import { toast } from "sonner"

export function KanbanBoard() {
  const { leads, pipelineStages, moveLeadToStage, getLeadsByStage } = useData()
  const [activeId, setActiveId] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const activeLead = activeId ? leads.find((l) => l.id === activeId) : null

  const handleDragStart = (event) => {
    setActiveId(event.active.id)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const activeLeadId = active.id
    const overId = over.id

    // Check if dropped on a column
    const overStage = pipelineStages.find((s) => s.id === overId)
    if (overStage) {
      const activeLead = leads.find((l) => l.id === activeLeadId)
      if (activeLead && activeLead.stageId !== overStage.id) {
        moveLeadToStage(activeLeadId, overStage.id)
        toast.success(`Moved ${activeLead.firstName} ${activeLead.lastName} to ${overStage.name}`)
      }
      return
    }

    // Check if dropped on another lead (same column reorder or cross-column)
    const overLead = leads.find((l) => l.id === overId)
    if (overLead) {
      const activeLead = leads.find((l) => l.id === activeLeadId)
      if (activeLead && activeLead.stageId !== overLead.stageId) {
        moveLeadToStage(activeLeadId, overLead.stageId)
        toast.success(`Moved ${activeLead.firstName} ${activeLead.lastName} to ${
          pipelineStages.find((s) => s.id === overLead.stageId)?.name
        }`)
      }
    }
  }

  const handleDragCancel = () => {
    setActiveId(null)
  }

  // Filter out won/lost for active pipeline view
  const activeStages = pipelineStages.filter(
    (s) => s.id !== "won" && s.id !== "lost"
  )

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 min-h-[calc(100vh-12rem)]">
        {activeStages.map((stage) => {
          const stageLeads = getLeadsByStage(stage.id)
          return (
            <KanbanColumn
              key={stage.id}
              stage={stage}
              leads={stageLeads}
            />
          )
        })}
      </div>

      <DragOverlay>
        {activeLead ? <KanbanCard lead={activeLead} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  )
}
