import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { Nav, isTab, type Tab } from "@/components/Nav";
import { Fleet } from "@/pages/Fleet";
import { Distribution } from "@/pages/Distribution";
import { Standard } from "@/pages/Standard";
import { enterProps } from "@/lib/enter";
import { useUrlParam } from "@/lib/urlState";
import { useTranslation } from "react-i18next";

export function App() {
  const { t } = useTranslation();
  const [param, setParam] = useUrlParam("tab", true);
  const tab: Tab = isTab(param) ? param : "fleet";
  const { data: meta } = useQuery({ queryKey: ["meta"], queryFn: api.meta });
  const section = t(`nav.${tab}`);

  useEffect(() => {
    document.title = `${section} · chrysa standards console`;
  }, [section]);

  return (
    <>
      <Nav tab={tab} onTab={(next) => next !== tab && setParam(next)} meta={meta} />
      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        {/* keyed by tab: a view change re-mounts the view, so its entrance plays once (FE-053) */}
        <div key={tab} {...enterProps()}>
          {tab === "fleet" && <Fleet meta={meta} />}
          {tab === "distribution" && <Distribution />}
          {tab === "standard" && <Standard meta={meta} />}
        </div>
      </main>
    </>
  );
}
