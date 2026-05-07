"use client";
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function InvitePage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmValue, setConfirmValue] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirmValue) {
        alert("Passwords do not match");
        return;
    }
    alert("Account created successfully");
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
      <div className="w-full max-w-md">
        <Card className="border-border/50 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">Accept Invitation</CardTitle>
            <CardDescription>
              Marcus Rivera has invited you to join PFC Command as an <strong className="text-foreground">Agent</strong>. Set your password to activate your account.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none" htmlFor="new-password">Password</label>
                <Input 
                  id="new-password" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none" htmlFor="confirm-password">Confirm Password</label>
                <Input 
                  id="confirm-password" 
                  type="password" 
                  value={confirmValue}
                  onChange={(e) => setConfirmValue(e.target.value)}
                  required 
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full">Create Account</Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
