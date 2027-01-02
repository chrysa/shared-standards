import type { FleetRow } from "@/api/types";

/** The empty value is the default and stays out of the URL. */
export const SHOW_FILTERS = ["", "errors", "unmeasured", "unlisted"] as const;
export const SORTS = ["", "errors"] as const;

interface FleetView {
  search: string;
  show: string;
  sort: string;
}

function matchesShow(row: FleetRow, show: string): boolean {
  if (show === "errors") return (row.compliance?.errors ?? 0) > 0;
  if (show === "unmeasured") return row.compliance === null;
  if (show === "unlisted") return !row.in_manifest;
  return true;
}

/** An unmeasured repository sorts last: it is unknown, not clean. */
function byErrors(a: FleetRow, b: FleetRow): number {
  const score = (row: FleetRow) => row.compliance?.errors ?? -1;
  const warnings = (row: FleetRow) => row.compliance?.warnings ?? -1;
  return score(b) - score(a) || warnings(b) - warnings(a) || a.name.localeCompare(b.name);
}

export function filterFleet(rows: FleetRow[], { search, show, sort }: FleetView): FleetRow[] {
  const needle = search.trim().toLowerCase();
  const kept = rows.filter((row) => row.name.toLowerCase().includes(needle) && matchesShow(row, show));
  return sort === "errors" ? kept.sort(byErrors) : kept;
}

/** Mirrors scripts/ci/build-repo-matrix.sh: status:dev repositories, narrowed by the typed subset. */
export function distributionTargets(rows: FleetRow[], only: string): { targets: string[]; ignored: string[] } {
  const dev = rows.filter((row) => row.in_manifest && row.status === "dev").map((row) => row.name);
  const typed = [...new Set(only.split(",").map((name) => name.trim()).filter(Boolean))];
  if (only.trim() === "") return { targets: dev, ignored: [] };
  return {
    targets: typed.filter((name) => dev.includes(name)),
    ignored: typed.filter((name) => !dev.includes(name)),
  };
}
