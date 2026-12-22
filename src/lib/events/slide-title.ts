export type TitleAccent = {
  head: string;
  accent: string;
  useAccent: boolean;
};

/** Red accent on tail letters for short 1–2 word titles (e.g. NOCTU-RNO). */
function accentTailLength(upper: string, words: string[]): number {
  if (words.length === 1 && upper.length >= 7) return 3;
  return 2;
}

export function getTitleAccent(title: string): TitleAccent {
  const upper = title.toUpperCase().trim();
  const words = upper.split(/\s+/).filter(Boolean);
  const isLongPhrase = /[,/&]|\bWITH\b/.test(upper);
  const isShort = words.length <= 2 && !isLongPhrase;

  if (isShort && upper.length > 2) {
    const tail = accentTailLength(upper, words);
    return {
      head: upper.slice(0, -tail),
      accent: upper.slice(-tail),
      useAccent: true,
    };
  }

  return { head: upper, accent: "", useAccent: false };
}

/** Heuristic starting size before binary-search fit (px). */
export function initialTitleFontPx(title: string): number {
  const len = title.length;
  if (len <= 8) return 136;
  if (len <= 14) return 104;
  if (len <= 22) return 80;
  if (len <= 32) return 64;
  if (len <= 48) return 52;
  return 40;
}

export const TITLE_FONT_MIN_PX = 28;
export const TITLE_FONT_MAX_PX = 136;
