/** Arrow, Home, End and type-to-find for a list of options (React and Svelte Dropdown). */
export type TypedSearch = { text: string; at: number };

const SEARCH_RESET_MS = 500;

/**
 * The index a key moves to among the enabled options, given their labels and
 * the current index (-1 for none). `null` when the key is not a list key, so the
 * caller leaves the event alone. Updates `typed` in place.
 */
export function listKeyIndex(key: string, labels: readonly string[], current: number, typed: TypedSearch): number | null {
  const count = labels.length;
  if (!count) return null;
  if (key === "ArrowDown") return current < 0 ? 0 : (current + 1) % count;
  if (key === "ArrowUp") return current < 0 ? count - 1 : (current - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key.length !== 1) return null;

  const now = Date.now();
  if (now - typed.at > SEARCH_RESET_MS) typed.text = "";
  // A space on its own still presses the focused button.
  if (key === " " && !typed.text) return null;
  typed.text += key.toLowerCase();
  typed.at = now;

  // Repeating one letter steps through the options that start with it.
  const repeated = [...typed.text].every((c) => c === typed.text[0]);
  const query = repeated ? typed.text[0]! : typed.text;
  const from = repeated ? current + 1 : Math.max(current, 0);
  for (let step = 0; step < count; step++) {
    const index = (from + step) % count;
    if (labels[index]!.trim().toLowerCase().startsWith(query)) return index;
  }
  return Math.max(current, 0);
}
