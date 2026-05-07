"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useTheme } from "next-themes";
import { Header } from "@/components/layout/header"; // ✅ import Header with SidebarTrigger
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  User,
  Bell,
  Palette,
  Shield,
  Smartphone,
  Monitor,
  Moon,
  Sun,
  Globe,
  Mail,
  MessageSquare,
  Volume2,
  Vibrate,
  Camera,
  Key,
  LogOut,
  Trash2,
} from "lucide-react";

export default function UserSettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState("profile");

  // Notification preferences
  const [notifications, setNotifications] = useState({
    email: {
      newLead: true,
      taskReminder: true,
      messageReply: true,
      weeklyDigest: true,
    },
    push: {
      newLead: true,
      taskReminder: true,
      messageReply: true,
      appointmentReminder: true,
    },
    inApp: {
      showBadges: true,
      soundEnabled: true,
      vibration: true,
    },
  });

  const handleNotificationChange = (category, key) => {
    setNotifications((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: !prev[category][key],
      },
    }));
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* ✅ Header with sidebar toggle icon */}
      <Header title="Settings" />

      <main className="flex-1 p-4 lg:p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Key Metrics Row - Account Overview */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Account Status</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Active</div>
                <p className="text-xs text-muted-foreground">
                  Role: {user?.role?.replace("_", " ") || "User"}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Notifications</CardTitle>
                <Bell className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Object.values(notifications.email).filter(Boolean).length +
                    Object.values(notifications.push).filter(Boolean).length +
                    Object.values(notifications.inApp).filter(Boolean).length}
                </div>
                <p className="text-xs text-muted-foreground">Enabled notifications</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Theme</CardTitle>
                <Palette className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold capitalize">{theme}</div>
                <p className="text-xs text-muted-foreground">Current appearance</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Security</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2FA</div>
                <p className="text-xs text-muted-foreground">Two-factor enabled</p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs Section */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 h-auto gap-1 p-1 bg-muted/50">
              <TabsTrigger
                value="profile"
                className="gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Profile</span>
              </TabsTrigger>
              <TabsTrigger
                value="notifications"
                className="gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Bell className="h-4 w-4" />
                <span className="hidden sm:inline">Notifications</span>
              </TabsTrigger>
              <TabsTrigger
                value="appearance"
                className="gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Palette className="h-4 w-4" />
                <span className="hidden sm:inline">Appearance</span>
              </TabsTrigger>
              <TabsTrigger
                value="security"
                className="gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">Security</span>
              </TabsTrigger>
            </TabsList>

            {/* Profile Settings */}
            <TabsContent value="profile" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Information</CardTitle>
                  <CardDescription>Update your personal details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Avatar */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                    <Avatar className="h-20 w-20 ring-2 ring-primary/20">
                      <AvatarImage src={user?.avatar || undefined} />
                      <AvatarFallback className="text-lg bg-primary/10 text-primary">
                        {user?.name?.split(" ").map((n) => n[0]).join("") || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-2">
                      <Button variant="outline" className="gap-2">
                        <Camera className="h-4 w-4" />
                        Change Photo
                      </Button>
                      <p className="text-xs text-muted-foreground">JPG, PNG or GIF. Max 2MB.</p>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        defaultValue={user?.name?.split(" ")[0] || ""}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        defaultValue={user?.name?.split(" ")[1] || ""}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        defaultValue={user?.email || ""}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        className="bg-background"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="title">Job Title</Label>
                    <Input id="title" placeholder="Sales Representative" className="bg-background" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <textarea
                      id="bio"
                      className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="Tell us a bit about yourself..."
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button className="gap-2">Save Changes</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Role Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Account Information</CardTitle>
                  <CardDescription>Your role and permissions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Role</p>
                      <p className="text-sm text-muted-foreground">
                        Your assigned role in the organization
                      </p>
                    </div>
                    <Badge className="capitalize w-fit">
                      {user?.role?.replace("_", " ") || "User"}
                    </Badge>
                  </div>
                  <Separator />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Organization</p>
                      <p className="text-sm text-muted-foreground">Your current organization</p>
                    </div>
                    <span className="font-medium">PFC Command Inc.</span>
                  </div>
                  <Separator />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Member Since</p>
                      <p className="text-sm text-muted-foreground">When you joined</p>
                    </div>
                    <span className="text-muted-foreground">January 15, 2025</span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications */}
            <TabsContent value="notifications" className="space-y-6">
              {/* Email Notifications */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    Email Notifications
                  </CardTitle>
                  <CardDescription>Configure which emails you receive</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">New Lead Assigned</p>
                      <p className="text-sm text-muted-foreground">
                        Get notified when a lead is assigned to you
                      </p>
                    </div>
                    <Switch
                      checked={notifications.email.newLead}
                      onCheckedChange={() => handleNotificationChange("email", "newLead")}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Task Reminders</p>
                      <p className="text-sm text-muted-foreground">
                        Receive reminders for upcoming tasks
                      </p>
                    </div>
                    <Switch
                      checked={notifications.email.taskReminder}
                      onCheckedChange={() => handleNotificationChange("email", "taskReminder")}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Message Replies</p>
                      <p className="text-sm text-muted-foreground">
                        Get notified when leads reply to messages
                      </p>
                    </div>
                    <Switch
                      checked={notifications.email.messageReply}
                      onCheckedChange={() => handleNotificationChange("email", "messageReply")}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Weekly Digest</p>
                      <p className="text-sm text-muted-foreground">
                        Summary of your weekly activity
                      </p>
                    </div>
                    <Switch
                      checked={notifications.email.weeklyDigest}
                      onCheckedChange={() => handleNotificationChange("email", "weeklyDigest")}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Push Notifications */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    Push Notifications
                  </CardTitle>
                  <CardDescription>Mobile and desktop notifications</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">New Lead Assigned</p>
                      <p className="text-sm text-muted-foreground">
                        Instant notification for new leads
                      </p>
                    </div>
                    <Switch
                      checked={notifications.push.newLead}
                      onCheckedChange={() => handleNotificationChange("push", "newLead")}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Task Reminders</p>
                      <p className="text-sm text-muted-foreground">
                        Get reminded before tasks are due
                      </p>
                    </div>
                    <Switch
                      checked={notifications.push.taskReminder}
                      onCheckedChange={() => handleNotificationChange("push", "taskReminder")}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Message Replies</p>
                      <p className="text-sm text-muted-foreground">
                        Real-time message notifications
                      </p>
                    </div>
                    <Switch
                      checked={notifications.push.messageReply}
                      onCheckedChange={() => handleNotificationChange("push", "messageReply")}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Appointment Reminders</p>
                      <p className="text-sm text-muted-foreground">
                        Notify before scheduled meetings
                      </p>
                    </div>
                    <Switch
                      checked={notifications.push.appointmentReminder}
                      onCheckedChange={() => handleNotificationChange("push", "appointmentReminder")}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* In-App Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    In-App Notifications
                  </CardTitle>
                  <CardDescription>
                    Control how notifications appear in the app
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div className="flex items-center gap-3">
                      <Bell className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Show Badges</p>
                        <p className="text-sm text-muted-foreground">
                          Display unread counts on icons
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.inApp.showBadges}
                      onCheckedChange={() => handleNotificationChange("inApp", "showBadges")}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div className="flex items-center gap-3">
                      <Volume2 className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Sound Effects</p>
                        <p className="text-sm text-muted-foreground">
                          Play sounds for notifications
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.inApp.soundEnabled}
                      onCheckedChange={() => handleNotificationChange("inApp", "soundEnabled")}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div className="flex items-center gap-3">
                      <Vibrate className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Vibration</p>
                        <p className="text-sm text-muted-foreground">
                          Haptic feedback on mobile
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.inApp.vibration}
                      onCheckedChange={() => handleNotificationChange("inApp", "vibration")}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Appearance */}
            <TabsContent value="appearance" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Theme</CardTitle>
                  <CardDescription>Choose your preferred appearance</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <button
                      onClick={() => setTheme("light")}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        theme === "light"
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-muted hover:border-muted-foreground/50"
                      }`}
                    >
                      <div className="h-12 w-12 rounded-full bg-white border flex items-center justify-center shadow-sm">
                        <Sun className="h-6 w-6 text-amber-500" />
                      </div>
                      <span className="text-sm font-medium">Light</span>
                    </button>
                    <button
                      onClick={() => setTheme("dark")}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        theme === "dark"
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-muted hover:border-muted-foreground/50"
                      }`}
                    >
                      <div className="h-12 w-12 rounded-full bg-zinc-900 border flex items-center justify-center shadow-sm">
                        <Moon className="h-6 w-6 text-blue-400" />
                      </div>
                      <span className="text-sm font-medium">Dark</span>
                    </button>
                    <button
                      onClick={() => setTheme("system")}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        theme === "system"
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-muted hover:border-muted-foreground/50"
                      }`}
                    >
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-white to-zinc-900 border flex items-center justify-center shadow-sm">
                        <Monitor className="h-6 w-6 text-gray-500" />
                      </div>
                      <span className="text-sm font-medium">System</span>
                    </button>
                  </div>
                </CardContent>
              </Card>

              {/* Localization */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Localization
                  </CardTitle>
                  <CardDescription>Language and regional settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Language</Label>
                      <Select defaultValue="en">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en">English (US)</SelectItem>
                          <SelectItem value="en-gb">English (UK)</SelectItem>
                          <SelectItem value="es">Spanish</SelectItem>
                          <SelectItem value="fr">French</SelectItem>
                          <SelectItem value="de">German</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Timezone</Label>
                      <Select defaultValue="america/los_angeles">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="america/los_angeles">Pacific Time (PT)</SelectItem>
                          <SelectItem value="america/denver">Mountain Time (MT)</SelectItem>
                          <SelectItem value="america/chicago">Central Time (CT)</SelectItem>
                          <SelectItem value="america/new_york">Eastern Time (ET)</SelectItem>
                          <SelectItem value="utc">UTC</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Date Format</Label>
                      <Select defaultValue="mdy">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                          <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                          <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Time Format</Label>
                      <Select defaultValue="12h">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="12h">12-hour (AM/PM)</SelectItem>
                          <SelectItem value="24h">24-hour</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Display Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>Display Settings</CardTitle>
                  <CardDescription>Customize your viewing experience</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Compact Mode</p>
                      <p className="text-sm text-muted-foreground">
                        Reduce spacing for more content
                      </p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Show Avatars</p>
                      <p className="text-sm text-muted-foreground">
                        Display profile pictures in lists
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Animations</p>
                      <p className="text-sm text-muted-foreground">
                        Enable interface animations
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security */}
            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Password</CardTitle>
                  <CardDescription>Update your password</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input id="currentPassword" type="password" className="bg-background" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input id="newPassword" type="password" className="bg-background" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input id="confirmPassword" type="password" className="bg-background" />
                  </div>
                  <div className="flex justify-end">
                    <Button>Update Password</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Two-Factor Auth */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    Two-Factor Authentication
                  </CardTitle>
                  <CardDescription>Add an extra layer of security</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border bg-primary/5">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <Shield className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">2FA Enabled</p>
                        <p className="text-sm text-muted-foreground">Using authenticator app</p>
                      </div>
                    </div>
                    <Button variant="outline">Manage</Button>
                  </div>
                  <div className="space-y-2 p-3 rounded-lg bg-muted/20">
                    <p className="text-sm font-medium">Recovery Codes</p>
                    <p className="text-sm text-muted-foreground">
                      Download recovery codes in case you lose access to your authenticator app.
                    </p>
                    <Button variant="outline" size="sm">
                      Download Recovery Codes
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Active Sessions */}
              <Card>
                <CardHeader>
                  <CardTitle>Active Sessions</CardTitle>
                  <CardDescription>Manage your active login sessions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    {
                      device: "MacBook Pro",
                      browser: "Chrome",
                      location: "San Francisco, CA",
                      current: true,
                      lastActive: "Now",
                    },
                    {
                      device: "iPhone 15",
                      browser: "Safari",
                      location: "San Francisco, CA",
                      current: false,
                      lastActive: "2 hours ago",
                    },
                    {
                      device: "Windows PC",
                      browser: "Edge",
                      location: "New York, NY",
                      current: false,
                      lastActive: "3 days ago",
                    },
                  ].map((session, i) => (
                    <div
                      key={i}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border gap-4"
                    >
                      <div className="flex items-center gap-4">
                        {session.device.includes("iPhone") ? (
                          <Smartphone className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <Monitor className="h-5 w-5 text-muted-foreground" />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium">{session.device}</p>
                            {session.current && <Badge variant="secondary">Current</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {session.browser} • {session.location}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <span className="text-sm text-muted-foreground">{session.lastActive}</span>
                        {!session.current && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                          >
                            Revoke
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full">
                    Sign Out All Other Sessions
                  </Button>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="border-destructive/50">
                <CardHeader>
                  <CardTitle className="text-destructive">Danger Zone</CardTitle>
                  <CardDescription>Irreversible account actions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Sign Out</p>
                      <p className="text-sm text-muted-foreground">
                        Sign out of your account on this device
                      </p>
                    </div>
                    <Button variant="outline" className="gap-2">
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </Button>
                  </div>
                  <Separator />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg hover:bg-muted/20">
                    <div>
                      <p className="font-medium">Delete Account</p>
                      <p className="text-sm text-muted-foreground">
                        Permanently delete your account and data
                      </p>
                    </div>
                    <Button variant="destructive" className="gap-2">
                      <Trash2 className="h-4 w-4" />
                      Delete Account
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}