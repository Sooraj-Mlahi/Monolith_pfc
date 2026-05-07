"use client";
import React, { useEffect } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import { DesktopSidebar } from './desktop-sidebar';
import { TopBar } from './top-bar';
import { MobileBottomTabBar } from './mobile-bottom-tab-bar';

export function AppLayout({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Only redirect if not loading, not authenticated, and not on auth pages
    if (!isLoading && !isAuthenticated && !pathname.startsWith('/login') && !pathname.startsWith('/forgot-password') && !pathname.startsWith('/reset-password') && !pathname.startsWith('/invite')) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-pulse-ring h-12 w-12 rounded-full bg-primary/40"></div></div>;
  }

  // Render raw children for auth pages
  if (!isAuthenticated && (pathname.startsWith('/login') || pathname.startsWith('/forgot-password') || pathname.startsWith('/reset-password') || pathname.startsWith('/invite'))) {
      return <>{children}</>;
  }

  // Prevent flash content before redirect
  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-muted/40">
      <DesktopSidebar />
      <div className="md:pl-64 flex flex-col min-h-screen">
        <TopBar />
        <main className="flex-1 pb-16 md:pb-0">
          <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full h-full">
            {children}
          </div>
        </main>
      </div>
      <MobileBottomTabBar />
    </div>
  );
}
