import { useState } from "react";
import { DRAFT_KEY, readStored, writeStored } from "@/lib/preferences";

export interface Draft {
  content: string;
  summary: string;
  /** Text the draft was started from, to notice that the standard changed since. */
  base: string;
}

function parseDraft(raw: string | null): Draft | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<Draft>;
    const valid = [value.content, value.summary, value.base].every((part) => typeof part === "string");
    return valid ? (value as Draft) : null;
  } catch {
    return null;
  }
}

/** The unsent edit of the standard: kept in this browser until its PR is opened or it is discarded. */
export function useDraft() {
  const [draft, setDraft] = useState<Draft | null>(() => parseDraft(readStored(DRAFT_KEY)));
  const [restored, setRestored] = useState(draft !== null);
  const [saved, setSaved] = useState(true);

  const update = (next: Draft | null) => {
    setDraft(next);
    if (!next) setRestored(false);
    setSaved(writeStored(DRAFT_KEY, next && JSON.stringify(next)));
  };
  return { draft, restored, saved, update };
}
