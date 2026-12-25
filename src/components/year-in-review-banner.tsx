"use client";

import { useMemo } from "react";
import { RecapLauncher, asRecap, recapBrandFromTenant } from "@bengo-hub/shared-ui-lib/recap";

import { useRecapLauncher } from "@/hooks/use-recap";
import { useBranding } from "@/providers/branding-provider";
import { orgRoute } from "@/lib/utils";

/**
 * Year in Review banner at the top of the dashboard in season. logistics-api decides the dates;
 * outside the season nothing renders. The first visit of the season opens the one-time spotlight.
 */
export function YearInReviewBanner({ orgSlug }: { orgSlug: string }) {
  const launcher = useRecapLauncher(orgSlug);
  const { tenant } = useBranding();
  // The shared helper reads name, logo and colours only; useCase is not part of logistics' brand.
  const brand = useMemo(() => recapBrandFromTenant(tenant && { ...tenant, useCase: "" }), [tenant]);
  return (
    <RecapLauncher
      recap={asRecap(launcher.data)}
      brand={brand}
      appKey="logistics"
      href={orgRoute(orgSlug, "/analytics/year-in-review")}
    />
  );
}
