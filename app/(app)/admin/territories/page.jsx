"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useData } from "@/contexts/data-context"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Plus, Pencil, MapPin, AlertCircle } from "lucide-react"

export default function TerritoriesPage() {
  const { user, hasPermission } = useAuth()
  const { territories, users, updateTerritory, addTerritory } = useData()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTerritory, setEditingTerritory] = useState(null)

  const safeUsers = users ?? []
  const [formData, setFormData] = useState({
    name: "",
    zipCodes: "",
    agentId: "",
    active: true,
  })
  const [error, setError] = useState("")

  const agents = safeUsers.filter((u) => u.role === "agent")

  const handleOpenModal = (territory = null) => {
    if (territory) {
      setEditingTerritory(territory)
      setFormData({
        name: territory.name,
        zipCodes: territory.zipCodes.join(", "),
        agentId: territory.agentId || "",
        active: territory.active,
      })
    } else {
      setEditingTerritory(null)
      setFormData({
        name: "",
        zipCodes: "",
        agentId: "",
        active: true,
      })
    }
    setError("")
    setIsModalOpen(true)
  }

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      setError("Territory name is required")
      return
    }

    // Check if agent already has a territory (unless editing current)
    if (formData.agentId) {
      const existingTerritory = territories.find(
        (t) =>
          t.agentId === formData.agentId &&
          (!editingTerritory || t.id !== editingTerritory.id)
      )
      if (existingTerritory) {
        setError(`This agent is already assigned to "${existingTerritory.name}"`)
        return
      }
    }

    const zipCodesArray = formData.zipCodes
      .split(",")
      .map((z) => z.trim())
      .filter((z) => z)

    const territoryData = {
      name: formData.name,
      zipCodes: zipCodesArray,
      agentId: formData.agentId || null,
      active: formData.active,
    }

    if (editingTerritory) {
      updateTerritory(editingTerritory.id, territoryData)
    } else {
      addTerritory(territoryData)
    }

    setIsModalOpen(false)
    setEditingTerritory(null)
    setFormData({ name: "", zipCodes: "", agentId: "", active: true })
  }

  const getAgentName = (agentId) => {
    const agent = safeUsers.find((u) => u.id === agentId)
    return agent ? agent.name : "Unassigned"
  }

  const getAvailableAgents = () => {
    // Show all agents, but indicate if they're already assigned
    return agents.map((agent) => {
      const hasTerritory = territories.find(
        (t) =>
          t.agentId === agent.id &&
          (!editingTerritory || t.id !== editingTerritory.id)
      )
      return { ...agent, hasTerritory }
    })
  }

  if (!hasPermission("manage_territories")) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 p-4 md:p-6">
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">
              You do not have permission to access this page.
            </p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Territory Management</h1>
              <p className="text-muted-foreground">
                Manage sales territories and agent assignments
              </p>
            </div>
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => handleOpenModal()}
                  className="min-h-[44px]"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  New Territory
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingTerritory ? "Edit Territory" : "New Territory"}
                  </DialogTitle>
                  <DialogDescription>
                    {editingTerritory
                      ? "Update territory details"
                      : "Create a new sales territory"}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {error && (
                    <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      {error}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="name">Territory Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="e.g., North Region"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="zipCodes">ZIP Codes</Label>
                    <Input
                      id="zipCodes"
                      value={formData.zipCodes}
                      onChange={(e) =>
                        setFormData({ ...formData, zipCodes: e.target.value })
                      }
                      placeholder="e.g., 90210, 90211, 90212"
                    />
                    <p className="text-xs text-muted-foreground">
                      Separate multiple ZIP codes with commas
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="agent">Assigned Agent</Label>
                    <Select
                      value={formData.agentId}
                      onValueChange={(value) =>
                        setFormData({ ...formData, agentId: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select an agent" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Unassigned</SelectItem>
                        {getAvailableAgents().map((agent) => (
                          <SelectItem
                            key={agent.id}
                            value={agent.id}
                            disabled={agent.hasTerritory}
                          >
                            {agent.name}
                            {agent.hasTerritory && " (Already assigned)"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="active">Active</Label>
                    <Switch
                      id="active"
                      checked={formData.active}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, active: checked })
                      }
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSubmit}>
                    {editingTerritory ? "Update" : "Create"} Territory
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Territory Name</TableHead>
                      <TableHead>ZIP Codes</TableHead>
                      <TableHead>Assigned Agent</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {territories.map((territory) => (
                      <TableRow key={territory.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            {territory.name}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-[200px] truncate">
                            {territory.zipCodes.join(", ")}
                          </div>
                        </TableCell>
                        <TableCell>{getAgentName(territory.agentId)}</TableCell>
                        <TableCell>
                          <Badge
                            variant={territory.active ? "default" : "secondary"}
                          >
                            {territory.active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenModal(territory)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {territories.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="text-center py-8 text-muted-foreground"
                        >
                          No territories created yet
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
