/**
 * Splits an email into what the person just wrote and the history their mail app quoted under it.
 * Nothing is deleted: the full text stays in the database and the quoted part can be opened in the inbox.
 */

// A date or an address is required, so an ordinary sentence ending in "wrote:" is not taken for a header.
const WROTE = /^\s*(?:On\b(?=.*(?:\d|@)).{4,300}|.{0,200}<[^<>\s]+@[^<>\s]+>\s*)\bwrote:\s*$/i;
const ORIGINAL = /^\s*-{2,}\s*(?:Original Message|Forwarded message)\s*-{2,}\s*$/i;

/** How many lines the quote header starting at line i takes up (0 if it is not one). */
function headerAt(lines: string[], i: number): number {
  const line = lines[i];
  if (WROTE.test(line) || ORIGINAL.test(line)) return 1;
  // Gmail wraps a long "On ... wrote:" line.
  if (/^\s*On\b/.test(line)) {
    for (let n = 2; n <= 3 && i + n <= lines.length; n++) if (WROTE.test(lines.slice(i, i + n).join(' '))) return n;
  }
  // Outlook: "From:" followed closely by "Sent:" or "Date:", sometimes under a rule of underscores.
  const outlook = (j: number) => /^\s*\*?From:\*?\s/.test(lines[j] || '') && lines.slice(j + 1, j + 5).some((l) => /^\s*\*?(?:Sent|Date):/.test(l));
  if (outlook(i)) return 1;
  if (/^\s*_{20,}\s*$/.test(line) && (outlook(i + 1) || outlook(i + 2))) return 1;
  return 0;
}

export interface SplitMail {
  /** What the sender wrote. */
  visible: string;
  /** The older mail quoted with it, or '' when there is none. */
  quoted: string;
}

export function splitQuoted(body: string | null | undefined): SplitMail {
  const text = String(body || '').replace(/\r\n?/g, '\n');
  const lines = text.split('\n');
  const keep: string[] = [];
  let cut = -1;
  for (let i = 0; i < lines.length; i++) {
    const size = headerAt(lines, i);
    if (size) {
      if (cut < 0) cut = i;
      const rest = lines.slice(i + size);
      // A reply typed under or between ">" lines: keep the lines that are not quoted.
      if (rest.some((l) => l.startsWith('>'))) keep.push(...rest.filter((l) => !l.startsWith('>')));
      break;
    }
    if (lines[i].startsWith('>')) { if (cut < 0) cut = i; }
    else keep.push(lines[i]);
  }
  const visible = keep.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  // A message that is nothing but a quote is shown whole.
  if (cut < 0 || !visible) return { visible: text.trim(), quoted: '' };
  return { visible, quoted: lines.slice(cut).join('\n').trim() };
}

/** One line for the conversation list and folded messages. */
export const oneLine = (body: string | null | undefined, max = 140) => splitQuoted(body).visible.replace(/\s+/g, ' ').trim().slice(0, max);
