"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { RecapResult } from "@bengo-hub/shared-ui-lib/recap";

import { getRecap, getRecapLauncher, refreshRecap } from "@/lib/api/recap";

const KEY = "logistics-recap";
const STALE_MS = 10 * 60 * 1000;

export function useRecap(slug: string, year: number, enabled = true) {
  return useQuery({
    queryKey: [KEY, slug, year],
    queryFn: () => getRecap(slug, year),
    enabled: enabled && !!slug && year > 2000,
    staleTime: STALE_MS,
    retry: 1,
  });
}

/** The dashboard banner's recap; quiet on errors (no banner without the plan feature). */
export function useRecapLauncher(slug: string) {
  return useQuery({
    queryKey: [KEY, "launcher", slug],
    queryFn: () => getRecapLauncher(slug).catch(() => null),
    enabled: !!slug,
    staleTime: 60 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useRefreshRecap(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (year: number) => refreshRecap(slug, year),
    onSuccess: (_d, year) => {
      qc.setQueryData<RecapResult>([KEY, slug, year], { status: "computing" });
      void qc.invalidateQueries({ queryKey: [KEY, slug, year] });
    },
  });
}
