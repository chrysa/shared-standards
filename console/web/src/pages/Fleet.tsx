import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "@/api/client";
import type { FleetRow, Meta } from "@/api/types";
import { Banner } from "@/components/Banner";
import { LoadError } from "@/components/LoadError";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { enterProps } from "@/lib/enter";
import { filterFleet, SHOW_FILTERS, SORTS } from "@/lib/fleet";
import { useUrlParam } from "@/lib/urlState";

function ComplianceBadge({ row }: { row: FleetRow }) {
  const { t } = useTranslation();
  if (!row.compliance) return <span className="text-muted-foreground">{t("fleet.notMeasured")}</span>;
  const { errors, warnings } = row.compliance;
  return (
    <span className="flex gap-2 whitespace-nowrap">
      {errors ? (
        <Badge variant="destructive">{t("fleet.errors", { count: errors })}</Badge>
      ) : (
        <Badge variant="success">{t("fleet.clean")}</Badge>
      )}
      {warnings ? <Badge variant="warning">{t("fleet.warnings", { count: warnings })}</Badge> : null}
    </span>
  );
}

function StatusCell({ row, meta }: { row: FleetRow; meta?: Meta }) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [value, setValue] = useState(row.status);
  const mutation = useMutation({
    mutationFn: (status: string) => api.setStatus(row.name, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fleet"] }),
  });
  // The current value stays selectable even when the valid list is missing or does not contain it.
  const options = [...new Set([...(meta?.valid_status ?? []), row.status])];
  return (
    <div>
      <span className="flex items-center gap-2">
        <Select
          value={value}
          aria-label={`${t("fleet.status")} ${row.name}`}
          onChange={(e) => {
            setValue(e.target.value);
            mutation.reset();
          }}
        >
          {options.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Button
          size="sm"
          variant="outline"
          aria-label={`${t("common.save")} ${row.name}`}
          disabled={mutation.isPending || value === row.status}
          onClick={() => mutation.mutate(value)}
        >
          {t("common.save")}
        </Button>
      </span>
      <span role="status" className="block text-xs text-success">
        {mutation.isSuccess && t("fleet.saved", { name: row.name, status: mutation.variables })}
      </span>
      {mutation.isError && (
        <span role="alert" className="block max-w-xs text-xs text-destructive">
          {t("fleet.saveFailed", { reason: (mutation.error as Error).message })}
        </span>
      )}
    </div>
  );
}

export function Fleet({ meta }: { meta?: Meta }) {
  const { t } = useTranslation();
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({ queryKey: ["fleet"], queryFn: api.fleet });
  const [search, setSearch] = useUrlParam("q");
  const [show, setShow] = useUrlParam("show");
  const [sort, setSort] = useUrlParam("sort");
  const rows = data?.rows ?? [];
  const visible = filterFleet(rows, { search, show, sort });
  const filtered = search !== "" || show !== "";

  return (
    <section>
      <h1 className="mb-1 text-2xl font-semibold">{t("fleet.title")}</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        {t("fleet.subtitle", { manifest: "repos.yml" })}
        {meta && !meta.central_configured ? ` · ${t("fleet.centralOff")}` : ""}
      </p>
      {isError && <LoadError message={(error as Error).message} busy={isFetching} onRetry={() => void refetch()} />}
      {data?.central_unreachable && <Banner kind="error">{data.central_unreachable}</Banner>}
      {isLoading && <p className="text-muted-foreground">{t("common.loading")}</p>}
      {/* A failed first load shows the error and Retry, never an empty table. */}
      {data && (
        <>
          <div className="mb-3 flex flex-wrap items-end gap-3 text-sm">
            <label className="flex w-full flex-col gap-1 sm:w-64">
              {t("fleet.search")}
              <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
            </label>
            <label className="flex flex-col gap-1">
              {t("fleet.show")}
              <Select className="h-9" value={show} onChange={(e) => setShow(e.target.value)}>
                {SHOW_FILTERS.map((id) => (
                  <option key={id} value={id}>
                    {t(`fleet.showOptions.${id || "all"}`)}
                  </option>
                ))}
              </Select>
            </label>
            <label className="flex flex-col gap-1">
              {t("fleet.sort")}
              <Select className="h-9" value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORTS.map((id) => (
                  <option key={id} value={id}>
                    {t(`fleet.sortOptions.${id || "name"}`)}
                  </option>
                ))}
              </Select>
            </label>
            <span role="status" className="py-2 text-muted-foreground">
              {t("fleet.shown", { shown: visible.length, total: rows.length })}
            </span>
          </div>
          {visible.length === 0 ? (
            <div className="flex flex-wrap items-center gap-3 rounded-md border border-border p-4 text-sm">
              {filtered ? t("fleet.noMatch") : t("fleet.empty")}
              {filtered && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setShow("");
                  }}
                >
                  {t("fleet.clear")}
                </Button>
              )}
            </div>
          ) : (
            <Table aria-label={t("fleet.title")}>
              <THead>
                <TR>
                  <TH>{t("fleet.repo")}</TH>
                  <TH>{t("fleet.status")}</TH>
                  <TH>{t("fleet.runtime")}</TH>
                  <TH>{t("fleet.compliance")}</TH>
                </TR>
              </THead>
              <TBody>
                {visible.map((row, index) => (
                  <TR key={row.name} {...enterProps(index)}>
                    <TD>
                      {row.html_url ? (
                        <a className="text-primary underline underline-offset-2" href={row.html_url} target="_blank" rel="noopener noreferrer">
                          {row.name}
                        </a>
                      ) : (
                        row.name
                      )}
                      {row.archived && <Badge className="ml-2">{t("fleet.archived")}</Badge>}
                      {!row.in_manifest && (
                        <Badge variant="warning" className="ml-2">
                          {t("fleet.notInManifest")}
                        </Badge>
                      )}
                    </TD>
                    <TD>{row.in_manifest ? <StatusCell row={row} meta={meta} /> : "—"}</TD>
                    <TD>
                      <Badge>{row.runtime ?? "—"}</Badge>
                    </TD>
                    <TD>
                      <ComplianceBadge row={row} />
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </>
      )}
    </section>
  );
}
