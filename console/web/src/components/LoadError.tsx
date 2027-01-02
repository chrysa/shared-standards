import { useTranslation } from "react-i18next";
import { Banner } from "@/components/Banner";
import { Button } from "@/components/ui/button";

interface LoadErrorProps {
  message: string;
  busy: boolean;
  onRetry: () => void;
}

/** A failed read: says what failed and offers Retry, so it is never mistaken for an empty result. */
export function LoadError({ message, busy, onRetry }: LoadErrorProps) {
  const { t } = useTranslation();
  return (
    <Banner kind="error">
      <span className="flex flex-wrap items-center justify-between gap-3">
        {message}
        <Button size="sm" variant="outline" className="text-foreground" disabled={busy} onClick={onRetry}>
          {t("common.retry")}
        </Button>
      </span>
    </Banner>
  );
}
