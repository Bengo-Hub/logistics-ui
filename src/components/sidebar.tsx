"use client";

import {
  AppSidebar,
  type AppSidebarGroup,
  type AppSidebarIcon,
} from "@bengo-hub/shared-ui-lib/navigation";
import { FeatureLock } from "@bengo-hub/shared-ui-lib/subscription";
import { useRecapNavBadge } from "@bengo-hub/shared-ui-lib/recap";
import {
  Banknote,
  BarChart3,
  CalendarRange,
  ClipboardList,
  FileText,
  Hexagon,
  LayoutDashboard,
  MapPin,
  Package,
  Server,
  Settings,
  Shield,
  Timer,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

import { useModuleAccess, useMyPermissions } from "@/hooks/use-module-access";
import { orgRoute } from "@/lib/utils";
import { useBranding } from "@/providers/branding-provider";
import { useAuthStore } from "@/store/auth";

/** Element id of the sidebar, for the header menu button's aria-controls. */
export const SIDEBAR_ID = "app-sidebar";

interface SidebarProps {
  /** Phone/tablet drawer (below 1024px). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Desktop icon rail, so a wide surface (the live tracking map) gets most of the width. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: AppSidebarIcon;
  permission?: string;
  moduleKey?: string;
  /** Subscription feature code that unlocks this item (exempt tenants always pass). */
  feature?: string;
}

interface NavGroup {
  label: string;
  moduleKey?: string;
  defaultCollapsed?: boolean;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { id: "dashboard", label: "Dashboard", href: "", icon: LayoutDashboard },
      { id: "analytics", label: "Analytics", href: "/analytics", icon: BarChart3, moduleKey: "analytics", feature: "driver_analytics", permission: "logistics.tasks.view" },
      { id: "year-in-review", label: "Year in Review", href: "/analytics/year-in-review", icon: CalendarRange, feature: "year_recap", permission: "logistics.tasks.view" },
    ],
  },
  {
    label: "Fleet",
    moduleKey: "fleet",
    items: [
      { id: "riders", label: "Riders", href: "/riders", icon: Users, permission: "logistics.fleet.view" },
      { id: "vehicles", label: "Vehicles", href: "/vehicles", icon: Truck, moduleKey: "vehicles" },
      { id: "shifts", label: "Shifts", href: "/shifts", icon: Timer, moduleKey: "shifts", feature: "rider_shifts", permission: "logistics.fleet.view" },
      { id: "zones", label: "Zones", href: "/zones", icon: Hexagon, permission: "logistics.zones.view" },
    ],
  },
  {
    label: "Delivery",
    items: [
      { id: "tasks", label: "Deliveries", href: "/tasks", icon: ClipboardList, permission: "logistics.tasks.view" },
      { id: "tracking", label: "Tracking", href: "/tracking", icon: MapPin, permission: "logistics.telemetry.view", feature: "live_tracking" },
    ],
  },
  {
    label: "Distribution",
    moduleKey: "distribution",
    items: [
      { id: "distribution", label: "Shipments", href: "/distribution", icon: Package, moduleKey: "distribution" },
    ],
  },
  {
    label: "Finance",
    defaultCollapsed: true,
    items: [
      { id: "cash", label: "Rider Cash", href: "/cash", icon: Banknote, permission: "logistics.tasks.manage" },
      { id: "earnings", label: "Earnings", href: "/earnings", icon: Wallet, permission: "logistics.earnings.view", moduleKey: "earnings", feature: "rider_payouts" },
      { id: "reporting", label: "Reports", href: "/reporting", icon: FileText, moduleKey: "reporting", feature: "performance_reports", permission: "logistics.tasks.view" },
    ],
  },
  {
    label: "Admin",
    defaultCollapsed: true,
    items: [
      { id: "rbac", label: "Roles & Perms", href: "/rbac", icon: Shield, moduleKey: "rbac", permission: "logistics.config.manage" },
      { id: "settings", label: "Settings", href: "/settings", icon: Settings, moduleKey: "settings", permission: "logistics.config.manage" },
    ],
  },
];

const platformNav: NavItem[] = [
  { id: "system-config", label: "System Config", href: "/platform", icon: Server },
];

function humanRole(role: string): string {
  return role.charAt(0).toUpperCase() + role.slice(1).replace(/_/g, " ");
}

/**
 * The shared AppSidebar (shared-ui-lib) with the brand from the logistics branding provider.
 * Module and permission gates hide items; subscription features never hide, they show the shared
 * FeatureLock chip and open the upgrade dialog ("show, don't hide").
 */
export function Sidebar({ open = false, onOpenChange, collapsed, onCollapsedChange }: SidebarProps) {
  const pathname = usePathname();
  const params = useParams();
  const orgSlug = (params.orgSlug as string) || "codevertex";
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);
  // Logistics permissions come from the service's own /auth/me (tenant admins get all of them);
  // the platform link is for real platform owners only, not tenant superusers.
  const { hasPermission } = useMyPermissions();
  const { hasModule } = useModuleAccess();
  const { tenant, getServiceTitle } = useBranding();
  const { resolvedTheme, setTheme } = useTheme();
  const isPlatformOwner = user?.isPlatformOwner ?? false;
  // "New" on Year in Review while the season runs, until the page is opened.
  const recapBadge = useRecapNavBadge("logistics");

  const toItems = (items: NavItem[]) =>
    items.map((item) => ({
      key: item.id,
      label: item.label,
      href: orgRoute(orgSlug, item.href),
      icon: item.icon,
      feature: item.feature,
      badge: item.id === "year-in-review" ? recapBadge : undefined,
      exact: item.href === "",
      hidden: (!!item.moduleKey && !hasModule(item.moduleKey)) || (!!item.permission && !hasPermission(item.permission)),
    }));

  const groups: AppSidebarGroup[] = [
    ...navGroups.map((group) => ({
      key: group.label,
      label: group.label,
      hidden: !!group.moduleKey && !hasModule(group.moduleKey),
      defaultOpen: !group.defaultCollapsed,
      items: toItems(group.items),
    })),
    { key: "platform", label: "Platform", hidden: !isPlatformOwner, items: toItems(platformNav) },
  ];

  const u = user as (typeof user & { fullName?: string; full_name?: string; firstName?: string }) | null;
  const displayName = u?.fullName || u?.full_name || u?.firstName || u?.email?.split("@")[0] || orgSlug;
  const primaryRole = (user?.roles ?? [])[0];

  return (
    <AppSidebar
      id={SIDEBAR_ID}
      brand={{
        name: getServiceTitle("Logistics"),
        logoUrl: tenant?.logoUrl ?? null,
        href: `/${orgSlug}`,
        badge: isPlatformOwner ? "Platform" : undefined,
      }}
      groups={groups}
      pathname={pathname}
      renderFeatureLock={(feature, node) => (
        <FeatureLock feature={feature} mode="badge">
          {node}
        </FeatureLock>
      )}
      LinkComponent={Link}
      user={user ? { name: displayName, email: user.email, subtitle: primaryRole ? humanRole(primaryRole) : "Dispatcher" } : null}
      onSignOut={() => void logout()}
      theme={{ isDark: resolvedTheme === "dark", onToggle: () => setTheme(resolvedTheme === "dark" ? "light" : "dark") }}
      collapsed={collapsed}
      onCollapsedChange={onCollapsedChange}
      mobileOpen={open}
      onMobileOpenChange={onOpenChange}
    />
  );
}
