import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@/i18n";
import { Distribution } from "./Distribution";

afterEach(() => vi.restoreAllMocks());

describe("Distribution", () => {
  it("introduces run rows with a capped stagger", async () => {
    const runs = Array.from({ length: 8 }, (_, i) => ({
      status: "completed",
      conclusion: i % 2 ? "success" : null,
      created_at: `2026-11-0${i + 1}`,
      html_url: `https://example.invalid/${i}`,
      event: "push",
    }));
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, status: 200, json: () => Promise.resolve({ runs, pulls: [] }) }),
    );
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <Distribution />
      </QueryClientProvider>,
    );
    const rows = (await screen.findAllByRole("row")).slice(1);
    expect(rows).toHaveLength(8);
    expect(rows.every((row) => row.classList.contains("enter"))).toBe(true);
    expect(rows[7].style.getPropertyValue("--enter-index")).toBe("5");
    expect(screen.getByText("None")).toBeInTheDocument();
  });
});

const repo = (name: string, status: string) => ({
  name, status, runtime: null, archived: false, in_manifest: true, html_url: "u", compliance: null,
});

function renderWith(answers: Record<string, { ok: boolean; body: unknown }>) {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    const { ok, body } = answers[init?.method === "POST" ? "POST" : url];
    return Promise.resolve({ ok, status: ok ? 200 : 502, json: () => Promise.resolve(body) });
  });
  vi.stubGlobal("fetch", fetchMock);
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <Distribution />
    </QueryClientProvider>,
  );
  return () => fetchMock.mock.calls.filter(([, init]) => init?.method === "POST").map(([, init]) => init?.body);
}
const empty = { ok: true, body: { runs: [], pulls: [] } };

describe("Distribution load failure", () => {
  it("shows the error with Retry, never an empty list", async () => {
    renderWith({ "/api/distribution": { ok: false, body: { detail: "GitHub unreachable" } } });
    expect(await screen.findByRole("alert")).toHaveTextContent("GitHub unreachable");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.queryByText("None")).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});

describe("Distribution apply", () => {
  const fleet = { ok: true, body: { rows: [repo("alpha", "dev"), repo("beta", "dev"), repo("old", "frozen")], central_unreachable: null } };

  it("names the targeted repos and sends nothing until confirmed", async () => {
    const posts = renderWith({ "/api/distribution": empty, "/api/fleet": fleet, POST: { ok: true, body: { ok: true, message: "sent" } } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(await screen.findByRole("dialog")).toHaveAccessibleName("Open a PR on up to 2 repos?");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(posts()).toEqual([]);

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "beta, old" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(await screen.findByRole("dialog")).toHaveAccessibleName("Open a PR on up to 1 repo?");
    expect(screen.getByText(/Ignored, not a status:dev repo: old/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open the PRs" }));
    await screen.findByText("sent");
    expect(posts()).toEqual([JSON.stringify({ mode: "apply", only: "beta, old" })]);
  });

  it("counts a check only for the selection that was sent", async () => {
    let answer = () => {};
    const sent = { ok: true, status: 200, json: () => Promise.resolve({ ok: true, message: "sent" }) };
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string, init?: RequestInit) =>
        init?.method === "POST"
          ? new Promise((resolve) => (answer = () => resolve(sent)))
          : Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(url === "/api/fleet" ? fleet.body : empty.body) }),
      ),
    );
    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <Distribution />
      </QueryClientProvider>,
    );
    const field = screen.getByRole("textbox");
    fireEvent.change(field, { target: { value: "alpha" } });
    fireEvent.click(screen.getByRole("button", { name: "Check (dry-run)" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Check (dry-run)" })).toBeDisabled());
    fireEvent.change(field, { target: { value: "beta" } }); // while the check of "alpha" is running
    answer();
    await screen.findByText("sent");

    const warning = /No check was started for this selection/;
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    await screen.findByRole("dialog");
    expect(screen.getByText(warning)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    fireEvent.change(field, { target: { value: "alpha" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    await screen.findByRole("dialog");
    expect(screen.queryByText(warning)).not.toBeInTheDocument();
  });

  it("says the number is unknown when the fleet cannot be read", async () => {
    renderWith({ "/api/distribution": empty, "/api/fleet": { ok: false, body: { detail: "down" } } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(await screen.findByRole("dialog")).toHaveAccessibleName("Apply without knowing the number of repos?");
  });
});
