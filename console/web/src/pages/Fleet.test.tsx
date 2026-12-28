import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Fleet } from "./Fleet";

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

function renderFleet(rows: unknown[]) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ rows, central_unreachable: null }),
    }),
  );
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <Fleet meta={undefined} />
    </QueryClientProvider>,
  );
}

describe("Fleet", () => {
  it("renders rows from the API", async () => {
    renderFleet([
      { name: "alpha", status: "dev", runtime: "container", archived: false, in_manifest: true, html_url: "u", compliance: null },
    ]);
    await waitFor(() => expect(screen.getByText("alpha")).toBeInTheDocument());
  });
});

describe("Fleet load failure", () => {
  it("shows the error with a retry action and no empty table", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503, statusText: "Service Unavailable", json: () => Promise.resolve({ detail: "Server unreachable" }) })
      .mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ rows: [{ name: "beta", status: "dev", runtime: null, archived: false, in_manifest: false, html_url: "u", compliance: null }], central_unreachable: null }),
      });
    vi.stubGlobal("fetch", fetchMock);
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <Fleet meta={undefined} />
      </QueryClientProvider>,
    );
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Server unreachable");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    screen.getByRole("button", { name: "Retry" }).click();
    await waitFor(() => expect(screen.getByText("beta")).toBeInTheDocument());
  });
});

const row = (name: string, errors: number | null, extra = {}) => ({
  name,
  status: "dev",
  runtime: null,
  archived: false,
  in_manifest: true,
  html_url: "u",
  compliance: errors === null ? null : { errors, warnings: 0, updated_at: "" },
  ...extra,
});
const names = () => screen.getAllByRole("link").map((link) => link.textContent);

describe("Fleet filters", () => {
  it("searches, filters and sorts, and keeps the choice in the URL", async () => {
    renderFleet([row("alpha", 1), row("beta", 4), row("gamma", 0), row("delta", null)]);
    await screen.findByText("alpha");
    fireEvent.change(screen.getByLabelText("Sort by"), { target: { value: "errors" } });
    expect(names()).toEqual(["beta", "alpha", "gamma", "delta"]);
    fireEvent.change(screen.getByLabelText("Show"), { target: { value: "errors" } });
    expect(names()).toEqual(["beta", "alpha"]);
    fireEvent.change(screen.getByLabelText("Search a repo"), { target: { value: "ALP" } });
    expect(names()).toEqual(["alpha"]);
    expect(window.location.search).toBe("?sort=errors&show=errors&q=ALP");
  });

  it("reads the filters from the URL and offers to clear them when nothing matches", async () => {
    window.history.replaceState(null, "", "/?q=nothing");
    renderFleet([row("alpha", 1)]);
    fireEvent.click(await screen.findByRole("button", { name: "Clear filters" }));
    expect(names()).toEqual(["alpha"]);
    expect(window.location.search).toBe("");
  });
});

describe("Fleet status", () => {
  it("says why a status was not saved", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((_url: string, init?: RequestInit) =>
        Promise.resolve(
          init?.method === "POST"
            ? { ok: false, status: 409, json: () => Promise.resolve({ detail: "manifest changed" }) }
            : { ok: true, status: 200, json: () => Promise.resolve({ rows: [row("alpha", 0)], central_unreachable: null }) },
        ),
      ),
    );
    const meta = { standards_full_name: "org/std", branch: "main", valid_status: ["dev", "frozen"], valid_runtime: [], central_configured: true };
    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <Fleet meta={meta} />
      </QueryClientProvider>,
    );
    const save = await screen.findByRole("button", { name: "Save alpha" });
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Status alpha"), { target: { value: "frozen" } });
    fireEvent.click(save);
    expect(await screen.findByRole("alert")).toHaveTextContent("Not saved: manifest changed");
  });
});
