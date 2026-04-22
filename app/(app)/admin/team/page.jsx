"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useData } from "@/contexts/data-context"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Plus, MoreHorizontal, Mail, Shield, UserPlus } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default function TeamPage() {
  const { user, hasPermission } = useAuth()
  const { users, addUser, updateUser } = useData()
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "agent",
    parentAgentId: "",
  })

  const agents = (users ?? []).filter((u) => u.role === "agent")

  const handleInvite = () => {
    if (!formData.name.trim() || !formData.email.trim()) return

    addUser({
      name: formData.name,
      email: formData.email,
      role: formData.role,
      parentAgentId: formData.role === "team_member" ? formData.parentAgentId : null,
      lastActive: new Date().toISOString(),
    })

    setIsInviteModalOpen(false)
    setFormData({ name: "", email: "", role: "agent", parentAgentId: "" })
  }

  const getParentAgentName = (parentId) => {
    const agent = users.find((u) => u.id === parentId)
    return agent ? agent.name : "-"
  }

  const getRoleBadgeVariant = (role) => {
    switch (role) {
      case "admin":
        return "default"
      case "agent":
        return "secondary"
      case "team_member":
        return "outline"
      default:
        return "outline"
    }
  }

  const getRoleLabel = (role) => {
    switch (role) {
      case "admin":
        return "Admin"
      case "agent":
        return "Agent"
      case "team_member":
        return "Team Member"
      default:
        return role
    }
  }

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  if (!hasPermission("manage_team")) {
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
              <h1 className="text-2xl font-bold">Team Management</h1>
              <p className="text-muted-foreground">
                Manage team members and their roles
              </p>
            </div>
            <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
              <DialogTrigger asChild>
                <Button className="min-h-[44px]">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite User
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite Team Member</DialogTitle>
                  <DialogDescription>
                    Send an invitation to join PFC Command
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="John Doe"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="john@example.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select
                      value={formData.role}
                      onValueChange={(value) =>
                        setFormData({ ...formData, role: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="agent">Agent</SelectItem>
                        <SelectItem value="team_member">Team Member</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.role === "team_member" && (
                    <div className="space-y-2">
                      <Label htmlFor="parentAgent">Parent Agent</Label>
                      <Select
                        value={formData.parentAgentId}
                        onValueChange={(value) =>
                          setFormData({ ...formData, parentAgentId: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select an agent" />
                        </SelectTrigger>
                        <SelectContent>
                          {agents.map((agent) => (
                            <SelectItem key={agent.id} value={agent.id}>
                              {agent.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsInviteModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleInvite}>
                    <Mail className="h-4 w-4 mr-2" />
                    Send Invite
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
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Parent Agent</TableHead>
                      <TableHead>Last Active</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((teamUser) => (
                      <TableRow key={teamUser.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs">
                                {getInitials(teamUser.name)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{teamUser.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {teamUser.email}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getRoleBadgeVariant(teamUser.role)}>
                            {getRoleLabel(teamUser.role)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {teamUser.parentAgentId
                            ? getParentAgentName(teamUser.parentAgentId)
                            : "-"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {teamUser.lastActive
                            ? formatDistanceToNow(new Date(teamUser.lastActive), {
                                addSuffix: true,
                              })
                            : "Never"}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Shield className="h-4 w-4 mr-2" />
                                Change Role
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive">
                                Remove User
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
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
