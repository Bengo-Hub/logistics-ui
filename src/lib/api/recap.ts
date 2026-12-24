import { normaliseRecapResult, type RecapResult } from "@bengo-hub/shared-ui-lib/recap";
import { api } from "./client";

/** The business's delivery year, or null when that year is not open yet. */
export async function getRecap(slug: string, year: number): Promise<RecapResult> {
  const { data } = await api.get<unknown>(`${slug}/recap`, { params: { year } });
  return normaliseRecapResult(data);
}

/** The year the dashboard banner promotes now, or null outside the season. */
export async function getRecapLauncher(slug: string): Promise<RecapResult> {
  const { data } = await api.get<unknown>(`${slug}/recap/launcher`);
  return normaliseRecapResult(data);
}

/** Drops the cached year so the next read computes it again (202), or 429 inside the cooldown. */
export async function refreshRecap(slug: string, year: number): Promise<void> {
  await api.post(`${slug}/recap/refresh`, { year });
}
