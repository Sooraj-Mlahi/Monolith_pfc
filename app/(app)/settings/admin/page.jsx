"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  Users, 
  Shield, 
  Database, 
  Zap, 
  Palette,
  Building2,
  CreditCard,
  Key,
  Plus,
  Pencil,
  Trash2,
  Mail,
  Phone,
  MoreHorizontal,
  CheckCircle,
  XCircle
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export default function AdminSettingsPage() {
  const { user, hasPermission } = useAuth()
  const [activeTab, setActiveTab] = useState("team")
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState("team_member")

  // Only admin can access this page
  if (!hasPermission("manage_users")) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Shield className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Access Denied</h2>
        <p className="text-muted-foreground">You don&apos;t have permission to access admin settings.</p>
      </div>
    )
  }

  const teamMembers = [
    { id: 1, name: "Sarah Chen", email: "sarah@pfccommand.com", role: "admin", avatar: null, status: "active", lastActive: "2 min ago" },
    { id: 2, name: "Marcus Johnson", email: "marcus@pfccommand.com", role: "agent", avatar: null, status: "active", lastActive: "15 min ago" },
    { id: 3, name: "Emily Rodriguez", email: "emily@pfccommand.com", role: "agent", avatar: null, status: "active", lastActive: "1 hour ago" },
    { id: 4, name: "David Kim", email: "david@pfccommand.com", role: "team_member", avatar: null, status: "invited", lastActive: "Never" },
    { id: 5, name: "Lisa Thompson", email: "lisa@pfccommand.com", role: "team_member", avatar: null, status: "active", lastActive: "3 hours ago" },
  ]

  const integrations = [
    { id: "email", name: "Email Integration", description: "Connect your email for automated outreach", connected: true, icon: Mail },
    { id: "calendar", name: "Calendar Sync", description: "Sync with Google Calendar or Outlook", connected: true, icon: Database },
    { id: "phone", name: "Phone System", description: "VoIP integration for call tracking", connected: false, icon: Phone },
    { id: "crm", name: "CRM Import", description: "Import data from other CRMs", connected: false, icon: Database },
  ]

  const handleInvite = () => {
    console.log("Inviting:", inviteEmail, "as", inviteRole)
    setInviteDialogOpen(false)
    setInviteEmail("")
    setInviteRole("team_member")
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6 md:px-6 md:py-8 lg:py-10">
        <div className="flex flex-col gap-6">
          {/* Header Section */}
          <div className="flex flex-col gap-1 border-b pb-4">
            <h1 className="text-3xl font-bold tracking-tight">Admin Settings</h1>
            <p className="text-muted-foreground">Manage your organization, team, and integrations</p>
          </div>

          {/* Key Metrics Row */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{teamMembers.length}</div>
                <p className="text-xs text-muted-foreground">Active: {teamMembers.filter(m => m.status === 'active').length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Integrations</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{integrations.filter(i => i.connected).length}</div>
                <p className="text-xs text-muted-foreground">Connected out of {integrations.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Security Level</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">High</div>
                <p className="text-xs text-muted-foreground">2FA & SSO Available</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Billing Status</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Pro Plan</div>
                <p className="text-xs text-muted-foreground">Next billing: May 1, 2025</p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs Section */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5 h-auto gap-1 p-1 bg-muted/50">
              <TabsTrigger value="team" className="gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Team</span>
              </TabsTrigger>
              <TabsTrigger value="organization" className="gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <Building2 className="h-4 w-4" />
                <span className="hidden sm:inline">Organization</span>
              </TabsTrigger>
              <TabsTrigger value="integrations" className="gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <Zap className="h-4 w-4" />
                <span className="hidden sm:inline">Integrations</span>
              </TabsTrigger>
              <TabsTrigger value="security" className="gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">Security</span>
              </TabsTrigger>
              <TabsTrigger value="billing" className="gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <CreditCard className="h-4 w-4" />
                <span className="hidden sm:inline">Billing</span>
              </TabsTrigger>
            </TabsList>

            {/* Team Management */}
            <TabsContent value="team" className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 flex-wrap gap-4">
                  <div>
                    <CardTitle>Team Members</CardTitle>
                    <CardDescription>Manage your team and their roles</CardDescription>
                  </div>
                  <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="gap-2 shadow-sm">
                        <Plus className="h-4 w-4" />
                        <span className="hidden sm:inline">Invite Member</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Invite Team Member</DialogTitle>
                        <DialogDescription>Send an invitation to join your organization</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="email">Email address</Label>
                          <Input 
                            id="email" 
                            placeholder="colleague@company.com" 
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="role">Role</Label>
                          <Select value={inviteRole} onValueChange={setInviteRole}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="agent">Agent</SelectItem>
                              <SelectItem value="team_member">Team Member</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleInvite}>Send Invitation</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {teamMembers.map((member) => (
                      <div 
                        key={member.id} 
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border bg-card hover:bg-accent/5 transition-colors gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <Avatar className="h-10 w-10 ring-1 ring-border">
                            <AvatarImage src={member.avatar || undefined} />
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {member.name.split(" ").map(n => n[0]).join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium">{member.name}</p>
                              <Badge variant={member.status === "active" ? "default" : "secondary"} className="capitalize">
                                {member.status === "active" ? (
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                ) : (
                                  <XCircle className="h-3 w-3 mr-1" />
                                )}
                                {member.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{member.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <div className="text-left sm:text-right">
                            <p className="text-sm font-medium capitalize">{member.role.replace("_", " ")}</p>
                            <p className="text-xs text-muted-foreground">{member.lastActive}</p>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit Role
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="h-4 w-4 mr-2" />
                                Remove
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Role Permissions */}
              <Card>
                <CardHeader>
                  <CardTitle>Role Permissions</CardTitle>
                  <CardDescription>Configure what each role can access</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr className="border-b">
                          <th className="text-left py-3 px-4 font-semibold">Permission</th>
                          <th className="text-center py-3 px-4 font-semibold">Admin</th>
                          <th className="text-center py-3 px-4 font-semibold">Agent</th>
                          <th className="text-center py-3 px-4 font-semibold">Team Member</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { name: "View Pipeline", admin: true, agent: true, member: true },
                          { name: "Edit Leads", admin: true, agent: true, member: false },
                          { name: "Delete Leads", admin: true, agent: false, member: false },
                          { name: "View Analytics", admin: true, agent: true, member: true },
                          { name: "Export Data", admin: true, agent: true, member: false },
                          { name: "Manage AI SDR", admin: true, agent: false, member: false },
                          { name: "Manage Team", admin: true, agent: false, member: false },
                          { name: "Billing Access", admin: true, agent: false, member: false },
                        ].map((perm, idx) => (
                          <tr key={perm.name} className={`border-b ${idx % 2 === 0 ? 'bg-background' : 'bg-muted/20'}`}>
                            <td className="py-3 px-4 font-medium">{perm.name}</td>
                            <td className="text-center py-3 px-4">
                              <Switch checked={perm.admin} disabled className="scale-90" />
                            </td>
                            <td className="text-center py-3 px-4">
                              <Switch checked={perm.agent} className="scale-90" />
                            </td>
                            <td className="text-center py-3 px-4">
                              <Switch checked={perm.member} className="scale-90" />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Organization Settings */}
            <TabsContent value="organization" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Organization Details</CardTitle>
                  <CardDescription>Update your company information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="org-name">Organization Name</Label>
                      <Input id="org-name" defaultValue="PFC Command Inc." className="bg-background" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="org-domain">Domain</Label>
                      <Input id="org-domain" defaultValue="pfccommand.com" className="bg-background" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="org-industry">Industry</Label>
                      <Select defaultValue="technology">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="technology">Technology</SelectItem>
                          <SelectItem value="finance">Finance</SelectItem>
                          <SelectItem value="healthcare">Healthcare</SelectItem>
                          <SelectItem value="retail">Retail</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="org-size">Company Size</Label>
                      <Select defaultValue="50-200">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1-10">1-10</SelectItem>
                          <SelectItem value="11-50">11-50</SelectItem>
                          <SelectItem value="50-200">50-200</SelectItem>
                          <SelectItem value="200-500">200-500</SelectItem>
                          <SelectItem value="500+">500+</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="org-address">Address</Label>
                    <Input id="org-address" defaultValue="123 Business Ave, Suite 100" className="bg-background" />
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="org-city">City</Label>
                      <Input id="org-city" defaultValue="San Francisco" className="bg-background" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="org-state">State</Label>
                      <Input id="org-state" defaultValue="CA" className="bg-background" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="org-zip">ZIP Code</Label>
                      <Input id="org-zip" defaultValue="94105" className="bg-background" />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button className="gap-2">Save Changes</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Branding */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Branding
                  </CardTitle>
                  <CardDescription>Customize your organization&apos;s appearance</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Logo</Label>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="h-20 w-20 rounded-xl border-2 border-dashed border-muted-foreground/25 flex items-center justify-center bg-muted/20">
                        <Building2 className="h-10 w-10 text-muted-foreground" />
                      </div>
                      <Button variant="outline" className="gap-2">
                        <Plus className="h-4 w-4" />
                        Upload Logo
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Brand Color</Label>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex gap-3">
                        {["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"].map((color) => (
                          <button
                            key={color}
                            className="h-8 w-8 rounded-full ring-2 ring-offset-2 ring-transparent hover:ring-foreground transition-all"
                            style={{ backgroundColor: color }}
                            aria-label={`Select ${color}`}
                          />
                        ))}
                      </div>
                      <Input className="w-32" defaultValue="#3b82f6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Integrations */}
            <TabsContent value="integrations" className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                {integrations.map((integration) => (
                  <Card key={integration.id} className="transition-all hover:shadow-md">
                    <CardContent className="pt-6">
                      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <integration.icon className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{integration.name}</h3>
                            <p className="text-sm text-muted-foreground">{integration.description}</p>
                          </div>
                        </div>
                        <Badge variant={integration.connected ? "default" : "secondary"} className="shrink-0">
                          {integration.connected ? "Connected" : "Not Connected"}
                        </Badge>
                      </div>
                      <div className="mt-6 flex justify-end">
                        <Button variant={integration.connected ? "outline" : "default"} size="sm">
                          {integration.connected ? "Configure" : "Connect"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* API Keys */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    API Keys
                  </CardTitle>
                  <CardDescription>Manage API keys for external integrations</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border gap-4">
                    <div>
                      <p className="font-medium">Production Key</p>
                      <p className="text-sm text-muted-foreground font-mono">pk_live_••••••••••••••••</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">Reveal</Button>
                      <Button variant="outline" size="sm">Regenerate</Button>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border gap-4">
                    <div>
                      <p className="font-medium">Test Key</p>
                      <p className="text-sm text-muted-foreground font-mono">pk_test_••••••••••••••••</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">Reveal</Button>
                      <Button variant="outline" size="sm">Regenerate</Button>
                    </div>
                  </div>
                  <Button variant="outline" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create New Key
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security */}
            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>Configure security options for your organization</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Two-Factor Authentication</p>
                      <p className="text-sm text-muted-foreground">Require 2FA for all team members</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Single Sign-On (SSO)</p>
                      <p className="text-sm text-muted-foreground">Enable SAML-based SSO</p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Session Timeout</p>
                      <p className="text-sm text-muted-foreground">Auto-logout after inactivity</p>
                    </div>
                    <Select defaultValue="8h">
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1h">1 hour</SelectItem>
                        <SelectItem value="4h">4 hours</SelectItem>
                        <SelectItem value="8h">8 hours</SelectItem>
                        <SelectItem value="24h">24 hours</SelectItem>
                        <SelectItem value="never">Never</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">IP Whitelisting</p>
                      <p className="text-sm text-muted-foreground">Restrict access to specific IPs</p>
                    </div>
                    <Switch />
                  </div>
                </CardContent>
              </Card>

              {/* Audit Log */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Security Events</CardTitle>
                  <CardDescription>Audit log of security-related activities</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { action: "User login", user: "sarah@pfccommand.com", time: "2 minutes ago", ip: "192.168.1.1" },
                      { action: "Password changed", user: "marcus@pfccommand.com", time: "1 hour ago", ip: "192.168.1.45" },
                      { action: "API key created", user: "sarah@pfccommand.com", time: "3 hours ago", ip: "192.168.1.1" },
                      { action: "New user invited", user: "sarah@pfccommand.com", time: "1 day ago", ip: "192.168.1.1" },
                      { action: "User login", user: "emily@pfccommand.com", time: "1 day ago", ip: "192.168.1.78" },
                    ].map((event, i) => (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b last:border-0 gap-2">
                        <div>
                          <p className="font-medium">{event.action}</p>
                          <p className="text-sm text-muted-foreground">{event.user}</p>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="text-sm">{event.time}</p>
                          <p className="text-xs text-muted-foreground font-mono">{event.ip}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" className="w-full mt-6">View Full Audit Log</Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Billing */}
            <TabsContent value="billing" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Current Plan</CardTitle>
                  <CardDescription>Manage your subscription and billing</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border bg-primary/5 gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-lg">Pro Plan</h3>
                        <Badge className="bg-primary/20 text-primary hover:bg-primary/20">Active</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">$99/month per user</p>
                    </div>
                    <Button variant="outline">Change Plan</Button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="p-4 rounded-xl border bg-card">
                      <p className="text-sm text-muted-foreground">Seats Used</p>
                      <p className="text-2xl font-bold">5 / 10</p>
                    </div>
                    <div className="p-4 rounded-xl border bg-card">
                      <p className="text-sm text-muted-foreground">Next Billing</p>
                      <p className="text-2xl font-bold">May 1, 2025</p>
                    </div>
                    <div className="p-4 rounded-xl border bg-card">
                      <p className="text-sm text-muted-foreground">Amount Due</p>
                      <p className="text-2xl font-bold">$495.00</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                  <CardDescription>Update your billing information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border gap-4">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-14 rounded-lg bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                        VISA
                      </div>
                      <div>
                        <p className="font-medium">•••• •••• •••• 4242</p>
                        <p className="text-sm text-muted-foreground">Expires 12/2027</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">Update</Button>
                  </div>
                  <Button variant="outline" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Payment Method
                  </Button>
                </CardContent>
              </Card>

              {/* Invoice History */}
              <Card>
                <CardHeader>
                  <CardTitle>Invoice History</CardTitle>
                  <CardDescription>Download past invoices</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { date: "Apr 1, 2025", amount: "$495.00", status: "Paid" },
                      { date: "Mar 1, 2025", amount: "$495.00", status: "Paid" },
                      { date: "Feb 1, 2025", amount: "$495.00", status: "Paid" },
                      { date: "Jan 1, 2025", amount: "$396.00", status: "Paid" },
                    ].map((invoice, i) => (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between py-3 border-b last:border-0 gap-2">
                        <div className="flex flex-wrap items-center gap-4">
                          <span className="text-sm font-medium">{invoice.date}</span>
                          <Badge variant="secondary" className="w-fit">{invoice.status}</Badge>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <span className="font-semibold">{invoice.amount}</span>
                          <Button variant="ghost" size="sm">Download</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}