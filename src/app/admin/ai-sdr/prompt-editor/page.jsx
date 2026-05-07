"use client";
import React, { useState } from 'react';
import { aiSdrConfig } from '@/lib/mock-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function PromptEditorPage() {
  const [prompt, setPrompt] = useState(aiSdrConfig.system_prompt);
  
  const variables = [
    "{lead.first_name}", "{property_address}", "{auction_date}", 
    "{equity_pct}", "{mortgage_status}", "{agent_first_name}"
  ];

  const insertVariable = (variable) => {
    setPrompt(prev => prev + " " + variable);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI SDR System Prompt</h1>
        <p className="text-muted-foreground text-sm mt-1">Configure the behavioral instructions for the AI SDR.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Core Instructions</CardTitle>
          <CardDescription>
            This prompt dictates how the AI will communicate with leads via Email and SMS.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea 
            className="min-h-[300px] font-mono text-sm resize-y"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          
          <div>
            <h4 className="text-sm font-medium mb-2 text-muted-foreground">Available Variables</h4>
            <div className="flex flex-wrap gap-2">
              {variables.map(v => (
                <button
                  key={v}
                  onClick={() => insertVariable(v)}
                  className="px-2 py-1 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-md text-xs font-mono border transition-colors min-h-[36px]"
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t bg-muted/20 px-6 py-4 flex justify-between">
          <Button variant="outline">Reset to Default</Button>
          <Button onClick={() => alert('Prompt saved successfully!')}>Save Prompt</Button>
        </CardFooter>
      </Card>
      
      <Card>
          <CardHeader>
            <CardTitle>Cadence Configuration</CardTitle>
            <CardDescription>Configure delay between automated outreach steps.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex justify-between items-center max-w-sm">
                <span className="text-sm">Step 1: Hours after classification</span>
                <input type="number" defaultValue={4} className="border bg-background p-1.5 rounded w-20 text-center" />
             </div>
             <div className="flex justify-between items-center max-w-sm">
                <span className="text-sm">Step 2: Hours after classification</span>
                <input type="number" defaultValue={48} className="border bg-background p-1.5 rounded w-20 text-center" />
             </div>
             <p className="text-xs text-muted-foreground pt-2">These are offsets from the moment a lead is classified as Warm. Step 1 fires at T+4h, Step 2 at T+48h.</p>
          </CardContent>
          <CardFooter className="border-t bg-muted/20 px-6 py-4">
            <Button>Save Cadence</Button>
          </CardFooter>
      </Card>
    </div>
  );
}
