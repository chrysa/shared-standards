import { useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

interface ApplyDialogProps {
  /** Repositories the run will target; undefined while the fleet could not be read. */
  targets?: string[];
  /** Names typed in the subset that are not status:dev repositories of the manifest. */
  ignored: string[];
  /** Whether a check was started for this same selection since the page was opened. */
  checked: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Native modal dialog: focus trap, Escape and focus return come from the browser. */
export function ApplyDialog({ targets, ignored, checked, onCancel, onConfirm }: ApplyDialogProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Layout effect: closing before the node is removed is what gives focus back to the Apply button.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    cancelRef.current?.focus(); // the safe choice, not the scrollable list
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="apply-title"
      className="w-[calc(100%-2rem)] max-w-lg rounded-lg border border-border bg-card p-5 text-card-foreground backdrop:bg-black/60"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id="apply-title" className="text-lg font-semibold">
        {targets ? t("distribution.applyTitle", { count: targets.length }) : t("distribution.applyTitleUnknown")}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {targets ? t("distribution.applyBody") : t("distribution.applyBodyUnknown")}
      </p>
      {!!targets?.length && (
        <ul
          className="mt-3 max-h-48 list-disc overflow-y-auto rounded-md border border-border py-2 pl-8 pr-3 font-mono text-sm"
          tabIndex={0}
          aria-label={t("distribution.targets")}
        >
          {targets.map((name) => (
            <li key={name} className="break-all">
              {name}
            </li>
          ))}
        </ul>
      )}
      {ignored.length > 0 && (
        <p className="mt-3 text-sm text-warning">{t("distribution.ignored", { names: ignored.join(", ") })}</p>
      )}
      {!checked && <p className="mt-3 text-sm text-warning">{t("distribution.notChecked")}</p>}
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <Button ref={cancelRef} variant="outline" onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button disabled={targets?.length === 0} onClick={onConfirm}>
          {t("distribution.applyNow")}
        </Button>
      </div>
    </dialog>
  );
}
