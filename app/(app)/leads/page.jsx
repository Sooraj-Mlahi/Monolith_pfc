"use client"

import { useState, useMemo, useRef } from "react"
import Link from "next/link"
import {
  Plus, Search, MoreHorizontal, ArrowUpDown, Building2,
  Mail, Phone, ChevronLeft, ChevronRight, Upload, UserCheck,
  FileText, CheckCircle2, AlertCircle, X, ChevronDown,
} from "lucide-react"
import { useData } from "@/contexts/data-context"
import { useAuth } from "@/contexts/auth-context"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
  DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { toast } from "sonner"

const ITEMS_PER_PAGE = 10

const CRM_FIELDS = [
  { value: "firstName", label: "First Name" },
  { value: "lastName", label: "Last Name" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "company", label: "Company" },
  { value: "jobTitle", label: "Job Title" },
  { value: "source", label: "Source" },
  { value: "value", label: "Deal Value" },
  { value: "notes", label: "Notes" },
  { value: "__skip__", label: "— Skip Column —" },
]

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) return { headers: [], rows: [] }
  const headers = lines[0].split(",").map((h) => h.replace(/"/g, "").trim())
  const rows = lines.slice(1).map((line) =>
    line.split(",").map((cell) => cell.replace(/"/g, "").trim())
  )
  return { headers, rows }
}

export default function LeadsPage() {
  const { leads, pipelineStages, deleteLead, updateLead, addLead } = useData()
  const { isAdmin, allUsers } = useAuth()

  const [searchQuery, setSearchQuery] = useState("")
  const [stageFilter, setStageFilter] = useState("all")
  const [sourceFilter, setSourceFilter] = useState("all")
  const [sortField, setSortField] = useState("createdAt")
  const [sortDirection, setSortDirection] = useState("desc")
  const [selectedLeads, setSelectedLeads] = useState([])
  const [currentPage, setCurrentPage] = useState(1)

  // CSV Import state
  const [csvOpen, setCsvOpen] = useState(false)
  const [csvStep, setCsvStep] = useState(1) // 1=upload, 2=map, 3=preview
  const [csvHeaders, setCsvHeaders] = useState([])
  const [csvRows, setCsvRows] = useState([])
  const [csvMapping, setCsvMapping] = useState({})
  const [csvFileName, setCsvFileName] = useState("")
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const sources = useMemo(() => {
    const uniqueSources = [...new Set(leads.map((l) => l.source))]
    return uniqueSources.filter(Boolean)
  }, [leads])

  const filteredLeads = useMemo(() => {
    let result = [...leads]
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (lead) =>
          lead.firstName.toLowerCase().includes(query) ||
          lead.lastName.toLowerCase().includes(query) ||
          lead.email.toLowerCase().includes(query) ||
          lead.company.toLowerCase().includes(query)
      )
    }
    if (stageFilter !== "all") result = result.filter((lead) => lead.stageId === stageFilter)
    if (sourceFilter !== "all") result = result.filter((lead) => lead.source === sourceFilter)
    result.sort((a, b) => {
      let aVal = a[sortField]
      let bVal = b[sortField]
      if (sortField === "name") {
        aVal = `${a.firstName} ${a.lastName}`
        bVal = `${b.firstName} ${b.lastName}`
      }
      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase()
        bVal = bVal?.toLowerCase() || ""
      }
      return sortDirection === "asc" ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1)
    })
    return result
  }, [leads, searchQuery, stageFilter, sourceFilter, sortField, sortDirection])

  const totalPages = Math.ceil(filteredLeads.length / ITEMS_PER_PAGE)
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const handleSort = (field) => {
    if (sortField === field) setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    else { setSortField(field); setSortDirection("asc") }
  }

  const handleSelectAll = (checked) => {
    setSelectedLeads(checked ? paginatedLeads.map((l) => l.id) : [])
  }

  const handleSelectLead = (leadId, checked) => {
    setSelectedLeads(checked ? [...selectedLeads, leadId] : selectedLeads.filter((id) => id !== leadId))
  }

  const handleBulkDelete = () => {
    selectedLeads.forEach((id) => deleteLead(id))
    toast.success(`Deleted ${selectedLeads.length} leads`)
    setSelectedLeads([])
  }

  const handleAssign = (leadId, userId) => {
    const user = allUsers.find((u) => u.id === userId)
    updateLead(leadId, { assignedTo: userId })
    toast.success(`Lead assigned to ${user?.name || "user"}`)
  }

  const getInitials = (firstName, lastName) =>
    `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase()

  const getStageInfo = (stageId) => pipelineStages.find((s) => s.id === stageId)

  const formatValue = (value) => {
    if (!value) return "-"
    return value >= 1000 ? `$${(value / 1000).toFixed(0)}K` : `$${value}`
  }

  const formatDate = (dateString) => {
    if (!dateString) return "-"
    return new Date(dateString).toLocaleDateString()
  }

  const getAssignedUser = (userId) => allUsers.find((u) => u.id === userId)

  // CSV handlers
  const processFile = (file) => {
    if (!file || !file.name.endsWith(".csv")) {
      toast.error("Please upload a valid .csv file")
      return
    }
    setCsvFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      const { headers, rows } = parseCSV(e.target.result)
      if (!headers.length) { toast.error("CSV file appears to be empty"); return }
      setCsvHeaders(headers)
      setCsvRows(rows)
      // Auto-map obvious matches
      const autoMap = {}
      headers.forEach((h) => {
        const lower = h.toLowerCase().replace(/[^a-z]/g, "")
        const match = CRM_FIELDS.find((f) => f.value !== "__skip__" && f.value.toLowerCase() === lower)
        autoMap[h] = match ? match.value : "__skip__"
      })
      setCsvMapping(autoMap)
      setCsvStep(2)
    }
    reader.readAsText(file)
  }

  const handleFileDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    processFile(file)
  }

  const handleFileInput = (e) => processFile(e.target.files[0])

  const handleImport = () => {
    let imported = 0
    csvRows.forEach((row) => {
      const lead = {}
      csvHeaders.forEach((header, i) => {
        const field = csvMapping[header]
        if (field && field !== "__skip__") lead[field] = row[i] || ""
      })
      if (lead.firstName || lead.lastName || lead.email) {
        addLead({ ...lead, stageId: "new", source: lead.source || "CSV Import" })
        imported++
      }
    })
    toast.success(`Successfully imported ${imported} leads`)
    setCsvOpen(false)
    setCsvStep(1)
    setCsvHeaders([])
    setCsvRows([])
    setCsvMapping({})
    setCsvFileName("")
  }

  const resetCsv = () => {
    setCsvStep(1)
    setCsvHeaders([])
    setCsvRows([])
    setCsvMapping({})
    setCsvFileName("")
  }

  const previewRows = csvRows.slice(0, 5)
  const mappedFields = Object.values(csvMapping).filter((v) => v !== "__skip__")

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        title="Leads"
        actions={
          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <Button variant="outline" size="sm" className="hidden sm:flex" onClick={() => { resetCsv(); setCsvOpen(true) }}>
              <Upload className="h-4 w-4 mr-2" />
              Import CSV
            </Button>
            <Button variant="outline" size="icon" className="sm:hidden h-8 w-8" onClick={() => { resetCsv(); setCsvOpen(true) }}>
              <Upload className="h-4 w-4" />
            </Button>
            <Button size="sm" asChild className="hidden sm:flex">
              <Link href="/pipeline">
                <Plus className="h-4 w-4 mr-2" />
                Add Lead
              </Link>
            </Button>
            <Button size="icon" asChild className="sm:hidden h-8 w-8">
              <Link href="/pipeline">
                <Plus className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        }
      />

      {/* CSV Import Modal */}
      <Dialog open={csvOpen} onOpenChange={(o) => { setCsvOpen(o); if (!o) resetCsv() }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto w-[95vw] sm:w-full">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Import Leads from CSV
            </DialogTitle>
            <DialogDescription>
              Upload a CSV file and map its columns to CRM fields.
            </DialogDescription>
          </DialogHeader>

          {/* Step indicators */}
          <div className="flex items-center gap-2 my-2">
            {["Upload File", "Map Fields", "Preview & Import"].map((label, i) => (
              <div key={label} className="flex items-center gap-2 flex-1">
                <div className={`flex items-center gap-1.5 text-sm font-medium ${csvStep === i + 1 ? "text-primary" : csvStep > i + 1 ? "text-green-500" : "text-muted-foreground"}`}>
                  {csvStep > i + 1
                    ? <CheckCircle2 className="h-4 w-4" />
                    : <span className={`h-5 w-5 rounded-full border-2 flex items-center justify-center text-xs ${csvStep === i + 1 ? "border-primary text-primary" : "border-muted-foreground"}`}>{i + 1}</span>
                  }
                  {label}
                </div>
                {i < 2 && <div className={`flex-1 h-px ${csvStep > i + 1 ? "bg-green-500" : "bg-border"}`} />}
              </div>
            ))}
          </div>

          {/* Step 1: Upload */}
          {csvStep === 1 && (
            <div
              className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer ${isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleFileDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
              <p className="font-medium mb-1">Drag & drop your CSV file here</p>
              <p className="text-sm text-muted-foreground mb-4">or click to browse files</p>
              <Badge variant="outline">Accepts .csv files only</Badge>
              <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleFileInput} />
            </div>
          )}

          {/* Step 2: Map Fields */}
          {csvStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  <span>{csvFileName}</span>
                  <Badge variant="secondary">{csvRows.length} rows</Badge>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setCsvStep(1)}>
                  <X className="h-4 w-4 mr-1" /> Change file
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Map each CSV column to a CRM field. Unmapped columns will be skipped.</p>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>CSV Column</TableHead>
                      <TableHead>Sample Data</TableHead>
                      <TableHead>Maps To CRM Field</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {csvHeaders.map((header) => (
                      <TableRow key={header}>
                        <TableCell className="font-medium">{header}</TableCell>
                        <TableCell className="text-muted-foreground text-xs max-w-[150px] truncate">
                          {csvRows[0]?.[csvHeaders.indexOf(header)] || "—"}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={csvMapping[header] || "__skip__"}
                            onValueChange={(val) => setCsvMapping((prev) => ({ ...prev, [header]: val }))}
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {CRM_FIELDS.map((f) => (
                                <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex items-center gap-2 text-sm">
                {mappedFields.length === 0
                  ? <><AlertCircle className="h-4 w-4 text-amber-500" /><span className="text-amber-500">No fields mapped yet</span></>
                  : <><CheckCircle2 className="h-4 w-4 text-green-500" /><span className="text-green-500">{mappedFields.length} field(s) mapped</span></>
                }
              </div>
            </div>
          )}

          {/* Step 3: Preview */}
          {csvStep === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <p className="font-medium">Ready to import <span className="text-primary">{csvRows.length} leads</span></p>
              </div>
              <p className="text-sm text-muted-foreground">Preview of first {Math.min(5, csvRows.length)} rows:</p>
              <div className="border rounded-lg overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {csvHeaders
                        .filter((h) => csvMapping[h] && csvMapping[h] !== "__skip__")
                        .map((h) => (
                          <TableHead key={h}>
                            {CRM_FIELDS.find((f) => f.value === csvMapping[h])?.label || h}
                          </TableHead>
                        ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {previewRows.map((row, ri) => (
                      <TableRow key={ri}>
                        {csvHeaders
                          .filter((h) => csvMapping[h] && csvMapping[h] !== "__skip__")
                          .map((h) => (
                            <TableCell key={h} className="text-sm">
                              {row[csvHeaders.indexOf(h)] || "—"}
                            </TableCell>
                          ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {csvRows.length > 5 && (
                <p className="text-xs text-muted-foreground">...and {csvRows.length - 5} more rows</p>
              )}
            </div>
          )}

          <DialogFooter className="gap-2 mt-4">
            {csvStep > 1 && (
              <Button variant="outline" onClick={() => setCsvStep(csvStep - 1)}>
                Back
              </Button>
            )}
            {csvStep === 2 && (
              <Button onClick={() => setCsvStep(3)} disabled={mappedFields.length === 0}>
                Preview Import
              </Button>
            )}
            {csvStep === 3 && (
              <Button onClick={handleImport} className="gap-2">
                <Upload className="h-4 w-4" />
                Import {csvRows.length} Leads
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <main className="flex-1 p-2 sm:p-4 lg:p-6 space-y-4 pb-24 sm:pb-4 lg:pb-6">
        {/* Filters Bar */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search leads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <Select value={stageFilter} onValueChange={setStageFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="All Stages" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stages</SelectItem>
                {pipelineStages.map((stage) => (
                  <SelectItem key={stage.id} value={stage.id}>{stage.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="All Sources" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                {sources.map((source) => (
                  <SelectItem key={source} value={source}>{source}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedLeads.length > 0 && (isAdmin) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    Actions ({selectedLeads.length})
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>Bulk Email</DropdownMenuItem>
                  <DropdownMenuItem>Add to Sequence</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive" onClick={handleBulkDelete}>
                    Delete Selected
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        <div className="text-sm text-muted-foreground">
          Showing {paginatedLeads.length} of {filteredLeads.length} leads
        </div>

        {/* Leads Table */}
        <div className="border rounded-lg overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={paginatedLeads.length > 0 && selectedLeads.length === paginatedLeads.length}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>
                  <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => handleSort("name")}>
                    Lead <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Company</TableHead>
                <TableHead>
                  <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => handleSort("stageId")}>
                    Stage <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => handleSort("value")}>
                    Value <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Source</TableHead>
                {isAdmin && <TableHead>Assigned To</TableHead>}
                <TableHead>
                  <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => handleSort("createdAt")}>
                    Created <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedLeads.map((lead) => {
                const stage = getStageInfo(lead.stageId)
                const assignedUser = getAssignedUser(lead.assignedTo)
                return (
                  <TableRow key={lead.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedLeads.includes(lead.id)}
                        onCheckedChange={(checked) => handleSelectLead(lead.id, checked)}
                      />
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="flex items-center gap-3 hover:underline">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(lead.firstName, lead.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{lead.firstName} {lead.lastName}</p>
                          <p className="text-xs text-muted-foreground">{lead.email}</p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <span>{lead.company}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {stage && (
                        <Badge variant="outline" className="flex items-center gap-1.5 w-fit">
                          <span className={`h-2 w-2 rounded-full ${stage.color}`} />
                          {stage.name}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{formatValue(lead.value)}</TableCell>
                    <TableCell><Badge variant="secondary">{lead.source}</Badge></TableCell>
                    {isAdmin && (
                      <TableCell>
                        {assignedUser ? (
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-[10px]">
                                {assignedUser.name.split(" ").map((n) => n[0]).join("")}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm">{assignedUser.name.split(" ")[0]}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Unassigned</span>
                        )}
                      </TableCell>
                    )}
                    <TableCell className="text-muted-foreground">{formatDate(lead.createdAt)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/leads/${lead.id}`}>View Profile</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Mail className="h-4 w-4 mr-2" />Send Email
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Phone className="h-4 w-4 mr-2" />Call
                          </DropdownMenuItem>
                          {isAdmin && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                  <UserCheck className="h-4 w-4 mr-2" />
                                  Assign To
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                  <DropdownMenuLabel>Select Agent</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  {allUsers.map((user) => (
                                    <DropdownMenuItem
                                      key={user.id}
                                      onClick={() => handleAssign(lead.id, user.id)}
                                    >
                                      <div className="flex items-center gap-2">
                                        <Avatar className="h-5 w-5">
                                          <AvatarFallback className="text-[10px]">
                                            {user.name.split(" ").map((n) => n[0]).join("")}
                                          </AvatarFallback>
                                        </Avatar>
                                        <div>
                                          <p className="text-sm">{user.name}</p>
                                          <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                                        </div>
                                        {lead.assignedTo === user.id && (
                                          <CheckCircle2 className="h-3 w-3 text-green-500 ml-auto" />
                                        )}
                                      </div>
                                    </DropdownMenuItem>
                                  ))}
                                </DropdownMenuSubContent>
                              </DropdownMenuSub>
                            </>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => { deleteLead(lead.id); toast.success("Lead deleted") }}
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
              {paginatedLeads.length === 0 && (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 9 : 8} className="h-24 text-center">
                    No leads found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
                <ChevronLeft className="h-4 w-4" />Previous
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                Next<ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
