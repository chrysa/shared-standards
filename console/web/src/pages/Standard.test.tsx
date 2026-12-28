import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@/i18n";
import { Standard } from "./Standard";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

function renderStandard(response: Partial<Response> & { json?: () => Promise<unknown> }) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <Standard meta={undefined} />
    </QueryClientProvider>,
  );
}

describe("Standard", () => {
  it("shows the editor once the standard loads", async () => {
    renderStandard({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ text: "50 lines/function", path: "STANDARDS.md" }),
    });
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: /standard/i })).toHaveValue("50 lines/function"),
    );
  });

  it("hides the editor and keeps the PR button unrenderable on load failure", async () => {
    // 502: GET /api/standard failed -> data undefined, isError true.
    renderStandard({ ok: false, status: 502, json: () => Promise.resolve({}) });
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    // The editor must not exist, so no empty PR can ever be opened from this state.
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /open pr|ouvrir une pr/i })).not.toBeInTheDocument();
  });
});

describe("Standard draft", () => {
  const load = (text: string) =>
    renderStandard({ ok: true, status: 200, json: () => Promise.resolve({ text, path: "STANDARDS.md" }) });
  const editor = () => screen.findByRole("textbox", { name: "Standard" });

  it("survives leaving the page, warns when the standard moved, and asks before discarding", async () => {
    load("v1");
    fireEvent.change(await editor(), { target: { value: "v1 edited" } });
    cleanup();
    load("v2");
    expect(await editor()).toHaveValue("v1 edited");
    expect(await screen.findByText(/The standard changed since this draft/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Discard draft" }));
    expect(await editor()).toHaveValue("v1 edited");
    fireEvent.click(screen.getByRole("button", { name: "Discard for good?" }));
    expect(await editor()).toHaveValue("v2");
    expect(localStorage).toHaveLength(0);
  });

  it("says so when the browser cannot keep the draft", async () => {
    load("v1");
    const field = await editor();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    fireEvent.change(field, { target: { value: "v1 edited" } });
    expect(screen.getByText(/refuses to keep the draft/)).toBeInTheDocument();
    expect(field).toHaveValue("v1 edited");
  });
});
