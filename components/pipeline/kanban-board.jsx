"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useData } from "@/contexts/data-context";
import { KanbanColumn } from "./kanban-column";
import { KanbanCard } from "./kanban-card";
import { toast } from "sonner";

const isLeadDormant = (lead, dormantDaysThreshold = 2) => {
  if (!lead.lastActivity) return true;

  const now = new Date();
  const lastActivity = new Date(lead.lastActivity);
  const diffTime = now - lastActivity;
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  return diffDays >= dormantDaysThreshold;
};

export function KanbanBoard() {
  const { leads, pipelineStages, moveLeadToStage, getLeadsByStage, updateLead } =
    useData();

  const [activeId, setActiveId] = useState(null);
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [pendingMove, setPendingMove] = useState(null);
  const [salePrice, setSalePrice] = useState("");
  // State for dormant pool visibility
  const [showDormantPool, setShowDormantPool] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const activeLead = activeId ? leads.find((l) => l.id === activeId) : null;

  // Filter leads for the dormant pool
  const dormantLeads = leads.filter(
    (lead) => isLeadDormant(lead) && lead.stageId !== "won"
  );

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;

    const activeLeadId = active.id;
    const overId = over.id;
    const overStage = pipelineStages.find((s) => s.id === overId);

    if (overStage) {
      const activeLead = leads.find((l) => l.id === activeLeadId);
      if (activeLead && activeLead.stageId !== overStage.id) {
        if (overStage.id === "won") {
          setPendingMove({
            leadId: activeLeadId,
            stageId: overStage.id,
            lead: activeLead,
          });
          setShowSaleModal(true);
          return;
        }
        moveLeadToStage(activeLeadId, overStage.id);
        toast.success(
          `Moved ${activeLead.firstName} ${activeLead.lastName} to ${overStage.name}`
        );
      }
      return;
    }

    const overLead = leads.find((l) => l.id === overId);
    if (overLead) {
      const activeLead = leads.find((l) => l.id === activeLeadId);
      if (activeLead && activeLead.stageId !== overLead.stageId) {
        const targetStage = pipelineStages.find((s) => s.id === overLead.stageId);
        if (targetStage && targetStage.id === "won") {
          setPendingMove({
            leadId: activeLeadId,
            stageId: targetStage.id,
            lead: activeLead,
          });
          setShowSaleModal(true);
          return;
        }
        moveLeadToStage(activeLeadId, overLead.stageId);
        toast.success(
          `Moved ${activeLead.firstName} ${activeLead.lastName} to ${
            pipelineStages.find((s) => s.id === overLead.stageId)?.name
          }`
        );
      }
    }
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  const handleSaleSubmit = () => {
    const parsedPrice = Number(salePrice);
    if (!salePrice || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      toast.error("Please enter a valid positive sale price.");
      return;
    }

    if (!pendingMove?.leadId) {
      toast.error("Unable to complete the sale. Please try again.");
      return;
    }

    updateLead(pendingMove.leadId, {
      salePrice: parsedPrice,
      stageId: pendingMove.stageId,
    });

    const closedLead = leads.find((l) => l.id === pendingMove.leadId);
    toast.success(
      `Closed ${closedLead?.firstName ?? "lead"} for $${parsedPrice.toLocaleString()}`
    );

    setShowSaleModal(false);
    setPendingMove(null);
    setSalePrice("");
  };

  const handleSaleCancel = () => {
    setShowSaleModal(false);
    setPendingMove(null);
    setSalePrice("");
  };

  const handleActivateLead = (leadId) => {
    updateLead(leadId, { lastActivity: new Date().toISOString() });
    toast.success("Lead activated and returned to the active pipeline.");
  };

  const activeStages = pipelineStages;

  return (
    <>
      {/* Toggle button for Dormant Pool */}
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setShowDormantPool(!showDormantPool)}
          className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition-colors"
        >
          {showDormantPool ? "Hide" : "Show"} Dormant Pool ({dormantLeads.length})
        </button>
      </div>

      {/* Main Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 min-h-[calc(100vh-12rem)] hide-scrollbar">
          {activeStages.map((stage) => {
            const stageLeads = getLeadsByStage(stage.id);
            return (
              <KanbanColumn key={stage.id} stage={stage} leads={stageLeads} />
            );
          })}
        </div>

        <DragOverlay>
          {activeLead ? <KanbanCard lead={activeLead} isDragging /> : null}
        </DragOverlay>
      </DndContext>

      {/* Dormant Pool Section */}
      {showDormantPool && (
        <div className="mt-8 border-t-2 border-amber-200 pt-6">
          <div className="bg-amber-50 rounded-xl p-5 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-amber-900">
                  🕰️ Dormant Leads (Inactive &gt; 48 hours)
                </h2>
                <p className="text-sm text-amber-700 mt-1">
                  Leads without recent activity and not yet closed.
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-amber-200 px-3 py-1 text-sm font-semibold text-amber-900">
                {dormantLeads.length} lead{dormantLeads.length === 1 ? "" : "s"}
              </span>
            </div>

            {dormantLeads.length === 0 ? (
              <div className="rounded-3xl border border-amber-200 bg-white p-6 text-center text-amber-900">
                No dormant leads found right now.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {dormantLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="rounded-3xl border border-amber-200 bg-white p-4 shadow-sm"
                  >
                    <div className="mb-3">
                      <h3 className="text-lg font-semibold text-slate-900">
                        {lead.firstName} {lead.lastName}
                      </h3>
                      <p className="text-sm text-slate-500">{lead.email}</p>
                    </div>
                    <div className="mb-4 text-sm text-amber-800">
                      <span className="font-medium">Last activity:</span>{" "}
                      {lead.lastActivity
                        ? new Date(lead.lastActivity).toLocaleString()
                        : "No activity recorded"}
                    </div>
                    <button
                      onClick={() => handleActivateLead(lead.id)}
                      className="inline-flex w-full items-center justify-center rounded-2xl bg-amber-600 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-700 transition"
                    >
                      Activate
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sale Price Modal */}
      {showSaleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-6">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              Close Deal with Sale Price
            </h2>
            <p className="text-sm leading-6 text-slate-600 mb-5">
              Enter a positive sale price before completing this move to the Won column.
            </p>

            <label className="mb-2 block text-sm font-medium text-slate-700">
              Sale price
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              placeholder="e.g. 525000"
              value={salePrice}
              onChange={(event) => setSalePrice(event.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                onClick={handleSaleCancel}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition"
                onClick={handleSaleSubmit}
              >
                Submit Sale Price
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
