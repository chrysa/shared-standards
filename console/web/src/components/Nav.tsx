import { SunMoon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toggleTheme } from "@/lib/preferences";
import type { Meta } from "@/api/types";

const TABS = ["fleet", "distribution", "standard"] as const;
export type Tab = (typeof TABS)[number];
export const isTab = (value: string): value is Tab => (TABS as readonly string[]).includes(value);

interface NavProps {
  tab: Tab;
  onTab: (t: Tab) => void;
  meta?: Meta;
}

export function Nav({ tab, onTab, meta }: NavProps) {
  const { t, i18n } = useTranslation();
  const toggleLang = () => void i18n.changeLanguage(i18n.language === "fr" ? "en" : "fr");

  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-border bg-card px-5 py-3">
      <b className="text-primary">⬡ standards console</b>
      <nav className="flex flex-wrap gap-1" aria-label={t("nav.sections")}>
        {TABS.map((id) => (
          <Button
            key={id}
            variant={tab === id ? "outline" : "ghost"}
            size="sm"
            aria-current={tab === id ? "page" : undefined}
            className={cn(tab === id && "text-foreground")}
            onClick={() => onTab(id)}
          >
            {t(`nav.${id}`)}
          </Button>
        ))}
      </nav>
      <div className="ml-auto flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        {meta && (
          <span className="break-all">
            {meta.standards_full_name}@{meta.branch}
          </span>
        )}
        <Button variant="ghost" size="sm" onClick={toggleLang} aria-label={t("nav.language")}>
          {i18n.language === "fr" ? "EN" : "FR"}
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={t("nav.theme")}>
          <SunMoon aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
