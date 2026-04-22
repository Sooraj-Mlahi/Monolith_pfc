"use client"

import { createContext, useContext, useState, useCallback } from "react"
import { users } from "@/lib/mock-data"

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(users[0]) // Default to admin

  const switchRole = useCallback((role) => {
    const user = users.find((u) => u.role === role)
    if (user) {
      setCurrentUser(user)
    }
  }, [])

  const switchUser = useCallback((userId) => {
    const user = users.find((u) => u.id === userId)
    if (user) {
      setCurrentUser(user)
    }
  }, [])

  const hasPermission = useCallback(
    (permission) => {
      const permissions = {
        admin: [
          "view_all_leads",
          "edit_all_leads",
          "delete_leads",
          "manage_users",
          "manage_settings",
          "view_analytics",
          "manage_ai_sdr",
          "manage_templates",
          "view_team_performance",
        ],
        agent: [
          "view_all_leads",
          "edit_own_leads",
          "view_analytics",
          "use_ai_sdr",
          "view_templates",
        ],
        team_member: [
          "view_assigned_leads",
          "edit_own_leads",
          "view_own_analytics",
        ],
      }

      return permissions[currentUser?.role]?.includes(permission) ?? false
    },
    [currentUser]
  )

  const isAdmin = currentUser?.role === "admin"
  const isAgent = currentUser?.role === "agent"
  const isTeamMember = currentUser?.role === "team_member"

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        switchRole,
        switchUser,
        hasPermission,
        isAdmin,
        isAgent,
        isTeamMember,
        allUsers: users,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
