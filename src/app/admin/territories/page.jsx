"use client";
import React from 'react';
import { territories } from '@/lib/mock-data';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

export default function TerritoriesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Territory Management</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage geographic boundaries and agent routing rules.</p>
        </div>
        <Button>New Territory</Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-muted/50 text-muted-foreground border-b">
              <tr>
                <th className="px-6 py-4 font-medium">Territory Name</th>
                <th className="px-6 py-4 font-medium">ZIP Codes</th>
                <th className="px-6 py-4 font-medium">Assigned Agent</th>
                <th className="px-6 py-4 font-medium text-center">Active</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {territories.map((t) => (
                <tr key={t.id} className="hover:bg-muted/30">
                  <td className="px-6 py-4 font-semibold">{t.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {t.zip_codes.map(z => (
                        <span key={z} className="bg-muted px-1.5 py-0.5 rounded text-xs border">{z}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {t.assigned_agent_id ? <span className="font-medium">Assigned</span> : <span className="text-muted-foreground italic">Unassigned</span>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                       <Switch checked={t.active} />
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="sm">Edit</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
