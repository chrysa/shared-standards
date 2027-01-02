/** Small per-browser preferences and drafts. Storage can be blocked: every access degrades to "not saved". */
export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Returns false when the browser refused to store the value, so the caller can say so. */
export function writeStored(key: string, value: string | null): boolean {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export const THEME_KEY = "console.theme";
export const LANG_KEY = "console.lang";
export const DRAFT_KEY = "console.standard-draft";

/** Dark is the default from index.html; only an explicit choice of light changes it. */
export function applyStoredTheme(): void {
  document.documentElement.classList.toggle("dark", readStored(THEME_KEY) !== "light");
}

export function toggleTheme(): void {
  const dark = document.documentElement.classList.toggle("dark");
  writeStored(THEME_KEY, dark ? "dark" : "light");
}
