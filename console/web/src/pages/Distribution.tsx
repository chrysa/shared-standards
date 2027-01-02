import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "@/api/client";
import { ApplyDialog } from "@/components/ApplyDialog";
import { Banner } from "@/components/Banner";
import { LoadError } from "@/components/LoadError";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { enterProps } from "@/lib/enter";
import { distributionTargets } from "@/lib/fleet";

/** Cancelled or skipped runs are neither a success nor a failure. */
const NEUTRAL = ["cancelled", "skipped", "neutral", "stale"];

function resultVariant(conclusion: string | null) {
  if (conclusion === "success") return "success";
  if (!conclusion || NEUTRAL.includes(conclusion)) return "default";
  return "destructive";
}

function formatDate(iso: string, language: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(language, { dateStyle: "medium", timeStyle: "short" });
}

export function Distribution() {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const [only, setOnly] = useState("");
  const [checkedFor, setCheckedFor] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["distribution"],
    queryFn: api.distribution,
  });
  // Read only when the dialog needs it: this is what tells how many repositories an apply touches.
  const fleet = useQuery({ queryKey: ["fleet"], queryFn: api.fleet, enabled: confirming });
  const run = useMutation({
    mutationFn: (sent: { mode: "check" | "apply"; only: string }) => api.runDistribution(sent.mode, sent.only),
    // The selection that was sent, not the field: it may have changed while the check was running.
    onSuccess: (_result, sent) => {
      if (sent.mode === "check") setCheckedFor(sent.only);
      return qc.invalidateQueries({ queryKey: ["distribution"] });
    },
  });
  const selection = fleet.data ? distributionTargets(fleet.data.rows, only) : undefined;
  const dialogReady = confirming && !fleet.isFetching;

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">{t("distribution.title")}</h1>
      {run.isError && <Banner kind="error">{(run.error as Error).message}</Banner>}
      {run.isSuccess && <Banner kind="success">{run.data.message}</Banner>}

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <label className="flex w-full flex-col gap-1 text-sm sm:w-64">
          {t("distribution.subset")}
          <Input placeholder="repo-a,repo-b" value={only} onChange={(e) => setOnly(e.target.value)} />
        </label>
        <Button variant="outline" disabled={run.isPending} onClick={() => run.mutate({ mode: "check", only })}>
          {t("distribution.check")}
        </Button>
        <Button disabled={run.isPending} onClick={() => setConfirming(true)}>
          {t("distribution.apply")}
        </Button>
        {confirming && !dialogReady && (
          <span role="status" className="py-2 text-sm text-muted-foreground">
            {t("distribution.readingTargets")}
          </span>
        )}
      </div>
      {dialogReady && (
        <ApplyDialog
          targets={fleet.isError ? undefined : selection?.targets}
          ignored={fleet.isError ? [] : (selection?.ignored ?? [])}
          checked={checkedFor === only}
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false);
            run.mutate({ mode: "apply", only });
          }}
        />
      )}

      {isError && <LoadError message={(error as Error).message} busy={isFetching} onRetry={() => void refetch()} />}
      {isLoading && <p className="text-muted-foreground">{t("common.loading")}</p>}
      {/* A failed read never shows as "no run" or "no PR". */}
      {data && (
        <>
          <h2 className="mb-2 text-lg font-semibold">{t("distribution.recentRuns")}</h2>
          {data.runs.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("distribution.noRuns")}</p>
          ) : (
            <Table aria-label={t("distribution.recentRuns")}>
              <THead>
                <TR>
                  <TH>{t("distribution.when")}</TH>
                  <TH>{t("distribution.event")}</TH>
                  <TH>{t("fleet.status")}</TH>
                  <TH>{t("distribution.result")}</TH>
                </TR>
              </THead>
              <TBody>
                {data.runs.map((r, index) => (
                  <TR key={r.html_url} {...enterProps(index)}>
                    <TD className="whitespace-nowrap">
                      <a className="text-primary underline underline-offset-2" href={r.html_url} target="_blank" rel="noopener noreferrer">
                        {formatDate(r.created_at, i18n.language)}
                      </a>
                    </TD>
                    <TD>{r.event}</TD>
                    <TD>{r.status}</TD>
                    <TD>
                      <Badge variant={resultVariant(r.conclusion)}>{r.conclusion ?? t("distribution.noResult")}</Badge>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}

          <h2 className="mb-2 mt-6 text-lg font-semibold">{t("distribution.openPrs")}</h2>
          {data.pulls.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("common.none")}</p>
          ) : (
            <ul className="list-disc pl-6 text-sm">
              {data.pulls.map((p) => (
                <li key={p.number}>
                  <a className="text-primary underline underline-offset-2" href={p.html_url} target="_blank" rel="noopener noreferrer">
                    #{p.number} {p.title}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
