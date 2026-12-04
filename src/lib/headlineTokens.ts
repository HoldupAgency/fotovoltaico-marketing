/**
 * Same splitting rules as {@link parseHeadline}, flattened into animatable tokens.
 * Use for word-by-word reveal animations.
 */
export type HeadlineToken =
  | { t: "br" }
  | { t: "space"; raw: string }
  | { t: "word"; text: string; italic: boolean };

function pushWords(segment: string, italic: boolean, tokens: HeadlineToken[]) {
  const bits = segment.split(/(\s+)/);
  for (const bit of bits) {
    if (bit === "") continue;
    if (/^\s+$/.test(bit)) {
      tokens.push({ t: "space", raw: bit });
    } else {
      tokens.push({ t: "word", text: bit, italic });
    }
  }
}

export function tokenizeHeadlineForWords(raw: string): HeadlineToken[] {
  const tokens: HeadlineToken[] = [];
  const parts = raw.split(/(\{[^}]+\}|\[\\n\])/g);

  for (const part of parts) {
    if (!part) continue;
    if (part === "[\\n]") {
      tokens.push({ t: "br" });
      continue;
    }
    if (part.startsWith("{") && part.endsWith("}")) {
      pushWords(part.slice(1, -1), true, tokens);
      continue;
    }
    pushWords(part, false, tokens);
  }

  return tokens;
}
