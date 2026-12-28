import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "@/api/client";
import type { Meta } from "@/api/types";
import { Banner } from "@/components/Banner";
import { LoadError } from "@/components/LoadError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useDraft } from "@/lib/draft";

export function Standard({ meta }: { meta?: Meta }) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch, isFetching } = useQuery({ queryKey: ["standard"], queryFn: api.standard });
  const { draft, restored, saved, update } = useDraft();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const loaded = data?.text ?? "";
  const content = draft?.content ?? loaded;
  const summary = draft?.summary ?? "";
  const changed = !!data && content !== loaded;
  const outdated = !!data && !!draft && draft.base !== loaded;

  const edit = useMutation({
    mutationFn: () => api.editStandard(content, summary),
    onSuccess: () => update(null),
  });
  const change = (part: { content?: string; summary?: string }) => {
    const next = { content, summary, base: draft?.base ?? loaded, ...part };
    setConfirmDiscard(false);
    update(next.content === loaded && next.summary === "" ? null : next);
  };

  return (
    <section>
      <h1 className="mb-1 text-2xl font-semibold">
        {t("standard.title")}
        {data && (
          <>
            {" — "}
            <code className="break-all text-base">{data.path}</code>
          </>
        )}
      </h1>
      {meta && (
        <p className="mb-4 text-sm text-muted-foreground">
          {t("standard.hint", { repo: meta.standards_full_name, branch: meta.branch })}
        </p>
      )}
      {edit.isError && <Banner kind="error">{t("standard.prFailed", { reason: (edit.error as Error).message })}</Banner>}
      {edit.isSuccess && (
        <Banner kind="success">
          <a className="underline" href={edit.data.pr_url} target="_blank" rel="noopener noreferrer">
            {t("standard.prOpened", { number: edit.data.pr_number, branch: edit.data.branch })}
          </a>
        </Banner>
      )}
      {isError && !data ? (
        <LoadError message={t("standard.loadError")} busy={isFetching} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <p className="text-muted-foreground">{t("common.loading")}</p>
      ) : (
        <>
          {outdated && <Banner kind="warning">{t("standard.outdated")}</Banner>}
          <Textarea
            value={content}
            spellCheck={false}
            readOnly={edit.isPending}
            aria-label={t("standard.title")}
            onChange={(e) => change({ content: e.target.value })}
          />
          <p role="status" className={saved ? "mt-1 text-xs text-muted-foreground" : "mt-1 text-xs text-warning"}>
            {draft && t(!saved ? "standard.notKept" : restored ? "standard.restored" : "standard.kept")}
          </p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <label className="flex min-w-0 flex-1 basis-64 flex-col gap-1 text-sm">
              {t("standard.summaryLabel")}
              <Input
                placeholder={t("standard.summary")}
                value={summary}
                readOnly={edit.isPending}
                onChange={(e) => change({ summary: e.target.value })}
              />
            </label>
            {draft && (
              <Button
                variant="outline"
                disabled={edit.isPending}
                onClick={() => {
                  if (confirmDiscard) update(null);
                  setConfirmDiscard(!confirmDiscard);
                }}
              >
                {t(confirmDiscard ? "standard.discardConfirm" : "standard.discard")}
              </Button>
            )}
            <Button disabled={edit.isPending || !changed || content.trim() === ""} onClick={() => edit.mutate()}>
              {t(edit.isPending ? "standard.opening" : "standard.openPr")}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
