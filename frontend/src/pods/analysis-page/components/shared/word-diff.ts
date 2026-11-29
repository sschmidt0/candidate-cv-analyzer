export interface DiffToken {
  text: string;
  changed: boolean;
}

const tokenize = (s: string) => s.split(/(\s+)/).filter(Boolean);
const isWord = (t: string) => !/^\s+$/.test(t);

/** Word-level LCS diff. Returns the tokens of `before` and `after`, flagging those not shared. */
export const wordDiff = (before: string, after: string): { before: DiffToken[]; after: DiffToken[] } => {
  const a = tokenize(before);
  const b = tokenize(after);
  const lcs: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const outA: DiffToken[] = a.map((text) => ({ text, changed: isWord(text) }));
  const outB: DiffToken[] = b.map((text) => ({ text, changed: isWord(text) }));
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      outA[i].changed = false;
      outB[j].changed = false;
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  return { before: outA, after: outB };
};
