"use client"

import { useState } from "react"
import { Plus, Filter, LayoutGrid, List, Archive } from "lucide-react"
import { useData } from "@/contexts/data-context"
import { Header } from "@/components/layout/header"
import { KanbanBoard } from "@/components/pipeline/kanban-board"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"

export default function PipelinePage() {
  const { leads, pipelineStages, addLead, getLeadsByStage } = useData()
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [filters, setFilters] = useState({
    source: [],
    assignee: [],
  })

  const wonLeads = getLeadsByStage("won")
  const lostLeads = getLeadsByStage("lost")
  const activeLeads = leads.filter((l) => l.stageId !== "won" && l.stageId !== "lost")

  const totalPipelineValue = activeLeads.reduce((sum, lead) => sum + (lead.value || 0), 0)

  const formatValue = (value) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    }
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`
    }
    return `$${value}`
  }

  const handleAddLead = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    
    const newLead = {
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      company: formData.get("company"),
      jobTitle: formData.get("jobTitle"),
      value: parseFloat(formData.get("value")) || 0,
      stageId: "new",
      source: formData.get("source") || "Manual",
      tags: [],
      notes: "",
    }

    addLead(newLead)
    toast.success(`Added ${newLead.firstName} ${newLead.lastName} to pipeline`)
    setIsAddDialogOpen(false)
    e.target.reset()
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        title="Pipeline"
        actions={
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Filter by Source</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem>Website</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>LinkedIn</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Referral</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Trade Show</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Cold Outreach</DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Lead
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <form onSubmit={handleAddLead}>
                  <DialogHeader>
                    <DialogTitle>Add New Lead</DialogTitle>
                    <DialogDescription>
                      Add a new lead to your pipeline. They will be added to the New Lead stage.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        <Input id="firstName" name="firstName" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input id="lastName" name="lastName" required />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" name="email" type="email" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input id="phone" name="phone" type="tel" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="company">Company</Label>
                        <Input id="company" name="company" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="jobTitle">Job Title</Label>
                        <Input id="jobTitle" name="jobTitle" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="value">Deal Value ($)</Label>
                        <Input id="value" name="value" type="number" min="0" step="1000" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="source">Source</Label>
                        <Select name="source" defaultValue="Website">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Website">Website</SelectItem>
                            <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                            <SelectItem value="Referral">Referral</SelectItem>
                            <SelectItem value="Trade Show">Trade Show</SelectItem>
                            <SelectItem value="Cold Outreach">Cold Outreach</SelectItem>
                            <SelectItem value="Webinar">Webinar</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Add Lead</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <main className="flex-1 p-2 sm:p-4 lg:p-6 pb-24 sm:pb-4 lg:pb-6">
        {/* Pipeline Stats */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Active Pipeline</p>
              <p className="text-2xl font-bold">{formatValue(totalPipelineValue)}</p>
            </div>
            <div className="h-8 w-px bg-border" />
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Active:</span>
                <Badge variant="secondary">{activeLeads.length}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-500">Won:</span>
                <Badge variant="secondary" className="bg-green-500/10 text-green-500">
                  {wonLeads.length}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-red-500">Lost:</span>
                <Badge variant="secondary" className="bg-red-500/10 text-red-500">
                  {lostLeads.length}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Kanban Board */}
        <KanbanBoard />
      </main>
    </div>
  )
}
