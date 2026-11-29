"use client";

import { useState } from "react";
import { VerifyEmailPrompt } from '@/components/auth/VerifyEmailPrompt';
import { AuthProvider } from "@/providers/auth-provider";
import { BrandingProvider } from "@/providers/branding-provider";
import { Header } from "@/components/header";
import { Sidebar, SIDEBAR_ID } from "@/components/sidebar";
import { PwaRegistration } from "@/components/pwa-registration";
import { PWAUpdateBanner } from "@/components/pwa-update-banner";
import { PlatformScopeGuard } from "@/components/platform-scope-guard";

import { Footer } from "@/components/footer";
import { SubscriptionBanner } from "@/components/subscription/subscription-banner";

export function OrgShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <AuthProvider>
      <BrandingProvider>
        <PlatformScopeGuard />
        <PWAUpdateBanner />
        <PwaRegistration />
        <div className="flex h-screen overflow-hidden bg-background">
          <Sidebar
            open={sidebarOpen}
            onOpenChange={setSidebarOpen}
            collapsed={sidebarCollapsed}
            onCollapsedChange={setSidebarCollapsed}
          />
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            <Header menuControls={SIDEBAR_ID} onMenuClick={() => setSidebarOpen(true)} />
            <SubscriptionBanner />
            <VerifyEmailPrompt />
            {/* The shell owns page spacing: pages render content only, so padding never
                doubles up or goes missing from one page to the next. */}
            <main className="flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
                {children}
              </div>
            </main>
            <Footer />
          </div>
        </div>
      </BrandingProvider>
    </AuthProvider>
  );
}
