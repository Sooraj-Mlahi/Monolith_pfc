"use client";
import React, { useState } from 'react';
import { tasks as mockTasks } from '@/lib/mock-data';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckSquare, Phone, Mail, DoorClosed, MoreHorizontal, Clock, Plus } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';

export default function TasksPage() {
  const { isAgent, isAdmin } = useAuth();
  const [tab, setTab] = useState('open');

  const getTaskIcon = (type) => {
    switch(type) {
      case 'cold_call': return <Phone className="h-5 w-5 text-blue-500" />;
      case 'cold_email': return <Mail className="h-5 w-5 text-emerald-500" />;
      case 'door_knock': return <DoorClosed className="h-5 w-5 text-rose-500" />;
      default: return <CheckSquare className="h-5 w-5 text-slate-500" />;
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'open': return <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-muted text-muted-foreground border">Open</span>;
      case 'in_progress': return <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">In Progress</span>;
      case 'done': return <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">Done</span>;
    }
  }

  const filteredTasks = mockTasks.filter(t => t.status === tab || (tab==='open' && t.status==='in_progress'));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage physical and digital outreach tasks.</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Assign Task
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <TabsList>
          <TabsTrigger value="open">Open & In Progress</TabsTrigger>
          <TabsTrigger value="done">Completed</TabsTrigger>
        </TabsList>
        <div className="mt-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTasks.map(task => {
              const isOverdue = task.status !== 'done' && new Date(task.due_date) < new Date();
              return (
                <Card key={task.id} className={`flex flex-col ${isOverdue ? 'border-rose-500/50 shadow-[0_0_15px_-3px_rgba(225,29,72,0.1)]' : ''}`}>
                  <CardContent className="p-4 flex-1 flex flex-col pt-5">
                    <div className="flex justify-between items-start mb-3">
                      <div className="p-2 bg-muted rounded-lg shrink-0">
                        {getTaskIcon(task.type)}
                      </div>
                      {getStatusBadge(task.status)}
                    </div>
                    <h3 className="font-semibold text-lg line-clamp-1 mb-1" title={task.title}>{task.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                      {task.description}
                    </p>
                    
                    <div className="space-y-3 pt-4 border-t mt-auto">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-muted-foreground'}`}>
                          <Clock className="h-3 w-3" /> 
                          {isOverdue ? 'Overdue: ' : 'Due: '}
                          {formatDateTime(task.due_date).split(',')[0]}
                        </div>
                      </div>
                      
                      {task.status !== 'done' && (
                        <div className="flex gap-2">
                          <Button className="w-full" size="sm" variant={task.status === 'open' ? 'default' : 'secondary'}>
                            {task.status === 'open' ? 'Start' : 'Mark Done'}
                          </Button>
                          <Button variant="outline" size="sm" className="px-2"><MoreHorizontal className="h-4 w-4" /></Button>
                        </div>
                      )}
                      {task.status === 'done' && task.outcome_notes && (
                         <div className="bg-muted p-2 rounded text-xs text-muted-foreground line-clamp-1">
                           <span className="font-semibold text-foreground mr-1">Outcome:</span>
                           {task.outcome_notes}
                         </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
          {filteredTasks.length === 0 && (
             <div className="text-center p-12 border rounded-xl bg-muted/20 text-muted-foreground mt-4">
               No tasks found in this view.
             </div>
          )}
        </div>
      </Tabs>
    </div>
  );
}
