"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { RecapPanel, asRecap, isRecapComputing, recapBrandFromTenant } from "@bengo-hub/shared-ui-lib/recap";
import { toast } from "sonner";

import { SubscriptionGate } from "@/components/subscription/subscription-gate";
import { useRecap, useRefreshRecap } from "@/hooks/use-recap";
import { useBranding } from "@/providers/branding-provider";

function recentYears(now = new Date()): number[] {
  const y = now.getFullYear();
  return [y, y - 1, y - 2];
}

/** The business's delivery year: deliveries, on-time share, peaks, top zone and riders. */
function YearInReviewInner() {
  const params = useParams();
  const slug = (params?.orgSlug as string) ?? "";
  const years = useMemo(() => recentYears(), []);
  const [year, setYear] = useState(years[0]);
  const { tenant } = useBranding();
  // The shared helper reads name, logo and colours only; useCase is not part of logistics' brand.
  const brand = useMemo(() => recapBrandFromTenant(tenant && { ...tenant, useCase: "" }), [tenant]);
  const q = useRecap(slug, year);
  const refresh = useRefreshRecap(slug);

  const onRefresh = () =>
    refresh.mutate(year, {
      onError: (err: unknown) => {
        const status = (err as { response?: { status?: number } })?.response?.status;
        toast.error(status === 429 ? "Refreshed a moment ago. Try again in a few minutes." : "The year in review could not be refreshed.");
      },
    });

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Year in Review</h1>
        <p className="text-sm text-muted-foreground">
          Your delivery year: jobs delivered, how many arrived on time, the busiest times and zones, and the riders who
          carried them.
        </p>
      </div>
      <RecapPanel
        recap={asRecap(q.data)}
        brand={brand}
        loading={q.isLoading || isRecapComputing(q.data)}
        error={q.isError ? q.error : undefined}
        onRetry={() => void q.refetch()}
        onRefresh={onRefresh}
        refreshing={refresh.isPending}
        years={years}
        year={year}
        onYearChange={setYear}
      />
    </div>
  );
}

export default function YearInReviewPage() {
  return (
    <SubscriptionGate feature="year_recap">
      <YearInReviewInner />
    </SubscriptionGate>
  );
}
