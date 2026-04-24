"use client"

import { createContext, useContext, useState, useCallback, useEffect } from "react"
import {
  users as initialUsers,
  territories as initialTerritories,
  leads as initialLeads,
  tasks as initialTasks,
  messages as initialMessages,
  threads as initialThreads,
  pipelineStages,
  aiSdrSequences as initialSequences,
  emailTemplates as initialTemplates,
  scheduledMeetings as initialMeetings,
  batchDataSources as initialBatchSources,
  analyticsData,
  activityLog as initialActivityLog,
} from "@/lib/mock-data"

const DataContext = createContext(undefined)

export function DataProvider({ children }) {
  const [users, setUsers] = useState(initialUsers)
  const [territories, setTerritories] = useState(initialTerritories)
  const [leads, setLeads] = useState(initialLeads)
  const [tasks, setTasks] = useState(initialTasks)
  const [messages, setMessages] = useState(initialMessages)
  const [threads, setThreads] = useState(initialThreads)
  const [sequences, setSequences] = useState(initialSequences)
  const [templates, setTemplates] = useState(initialTemplates)
  const [meetings, setMeetings] = useState(initialMeetings)
  const [batchSources, setBatchSources] = useState(initialBatchSources)
  const [activityLog, setActivityLog] = useState(initialActivityLog)
  const [loading, setLoading] = useState(true)

  // Fetch leads from API
  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/leads")
      if (response.ok) {
        const data = await response.json()
        setLeads(data)
      }
    } catch (error) {
      console.error("Failed to fetch leads:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchLeads()
  }, [fetchLeads])

  // Lead operations
  const addLead = useCallback((lead) => {
    const newLead = {
      ...lead,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setLeads((prev) => [...prev, newLead])
    addActivity({
      type: "lead_created",
      description: `New lead added: ${lead.firstName} ${lead.lastName}`,
      leadId: newLead.id,
    })
    return newLead
  }, [])

  const updateLead = useCallback((leadId, updates) => {
    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === leadId
          ? { ...lead, ...updates, updatedAt: new Date().toISOString() }
          : lead
      )
    )
  }, [])

  const deleteLead = useCallback((leadId) => {
    setLeads((prev) => prev.filter((lead) => lead.id !== leadId))
  }, [])

  const moveLeadToStage = useCallback((leadId, stageId) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id === leadId) {
          const oldStage = lead.stageId
          addActivity({
            type: "stage_changed",
            description: `Lead moved from ${oldStage} to ${stageId}`,
            leadId,
            metadata: { from: oldStage, to: stageId },
          })
          return { ...lead, stageId, updatedAt: new Date().toISOString() }
        }
        return lead
      })
    )
  }, [])

  // Task operations
  const addTask = useCallback((task) => {
    const newTask = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
      completedAt: null,
    }
    setTasks((prev) => [...prev, newTask])
    return newTask
  }, [])

  const updateTask = useCallback((taskId, updates) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              ...updates,
              completedAt:
                updates.status === "completed"
                  ? new Date().toISOString()
                  : task.completedAt,
            }
          : task
      )
    )
  }, [])

  const deleteTask = useCallback((taskId) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId))
  }, [])

  const addUser = useCallback((user) => {
    const newUser = {
      ...user,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString(),
    }
    setUsers((prev) => [...prev, newUser])
    return newUser
  }, [])

  const updateUser = useCallback((userId, updates) => {
    setUsers((prev) =>
      prev.map((user) => (user.id === userId ? { ...user, ...updates } : user))
    )
  }, [])

  const deleteUser = useCallback((userId) => {
    setUsers((prev) => prev.filter((user) => user.id !== userId))
  }, [])

  const addTerritory = useCallback((territory) => {
    const newTerritory = {
      ...territory,
      id: `territory-${Date.now()}`,
    }
    setTerritories((prev) => [...prev, newTerritory])
    return newTerritory
  }, [])

  const updateTerritory = useCallback((territoryId, updates) => {
    setTerritories((prev) =>
      prev.map((territory) =>
        territory.id === territoryId ? { ...territory, ...updates } : territory
      )
    )
  }, [])

  const deleteTerritory = useCallback((territoryId) => {
    setTerritories((prev) => prev.filter((territory) => territory.id !== territoryId))
  }, [])

  // Message operations
  const addMessage = useCallback((message) => {
    const newMessage = {
      ...message,
      id: `msg-${Date.now()}`,
      createdAt: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, newMessage])
    return newMessage
  }, [])

  // Meeting operations
  const addMeeting = useCallback((meeting) => {
    const newMeeting = {
      ...meeting,
      id: `meet-${Date.now()}`,
    }
    setMeetings((prev) => [...prev, newMeeting])
    addActivity({
      type: "meeting_scheduled",
      description: `Meeting scheduled: ${meeting.title}`,
      leadId: meeting.leadId,
    })
    return newMeeting
  }, [])

  const updateMeeting = useCallback((meetingId, updates) => {
    setMeetings((prev) =>
      prev.map((meeting) =>
        meeting.id === meetingId ? { ...meeting, ...updates } : meeting
      )
    )
  }, [])

  const deleteMeeting = useCallback((meetingId) => {
    setMeetings((prev) => prev.filter((meeting) => meeting.id !== meetingId))
  }, [])

  // Sequence operations
  const updateSequence = useCallback((sequenceId, updates) => {
    setSequences((prev) =>
      prev.map((seq) => (seq.id === sequenceId ? { ...seq, ...updates } : seq))
    )
  }, [])

  // Activity log
  const addActivity = useCallback((activity) => {
    const newActivity = {
      ...activity,
      id: `act-${Date.now()}`,
      createdAt: new Date().toISOString(),
    }
    setActivityLog((prev) => [newActivity, ...prev])
  }, [])

  // Computed values
  const getLeadsByStage = useCallback(
    (stageId) => {
      return leads.filter((lead) => lead.stageId === stageId)
    },
    [leads]
  )

  const getLeadById = useCallback(
    (leadId) => {
      return leads.find((lead) => lead.id === leadId)
    },
    [leads]
  )

  const getTasksByLead = useCallback(
    (leadId) => {
      return tasks.filter((task) => task.leadId === leadId)
    },
    [tasks]
  )

  const getMessagesByLead = useCallback(
    (leadId) => {
      return messages.filter((msg) => msg.leadId === leadId)
    },
    [messages]
  )

  const getThreadsByLead = useCallback(
    (leadId) => {
      return threads.filter((thread) => thread.leadId === leadId)
    },
    [threads]
  )

  const getMeetingsByLead = useCallback(
    (leadId) => {
      return meetings.filter((meeting) => meeting.leadId === leadId)
    },
    [meetings]
  )

  return (
    <DataContext.Provider
      value={{
        // Data
        users,
        territories,
        leads,
        tasks,
        messages,
        threads,
        sequences,
        templates,
        meetings,
        batchSources,
        activityLog,
        pipelineStages,
        analyticsData,
        loading,
        fetchLeads,
        // Lead operations
        addLead,
        updateLead,
        deleteLead,
        moveLeadToStage,
        getLeadsByStage,
        getLeadById,
        // Task operations
        addTask,
        updateTask,
        deleteTask,
        getTasksByLead,
        // User operations
        addUser,
        updateUser,
        deleteUser,
        // Territory operations
        addTerritory,
        updateTerritory,
        deleteTerritory,
        // Message operations
        addMessage,
        getMessagesByLead,
        getThreadsByLead,
        // Meeting operations
        addMeeting,
        updateMeeting,
        deleteMeeting,
        getMeetingsByLead,
        // Sequence operations
        updateSequence,
        // Activity
        addActivity,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}
