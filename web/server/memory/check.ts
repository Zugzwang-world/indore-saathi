// The number check (contract/README.md, Memory; architecture rule 3): every number the AI writes must already be in
// what code counted. Used by the memory's plan wording and by the officials' questions.
//   - Every digit run in the text must appear among the allowed sources' digit runs (Devanagari digits normalised
//     first; leading zeros ignored, so "09" matches "9" and "00" matches "0").
//   - Number words fail outright: English one to twenty, Hindi एक to बीस. Numbers are written as numerals.

const DEVANAGARI_DIGITS = '०१२३४५६७८९'

/** Devanagari digits to ASCII ("२३" → "23"). */
export function normaliseDigits(s: string): string {
  return s.replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)))
}

const canon = (run: string) => run.replace(/^0+(?=\d)/, '')

/** Every run of digits in the text, normalised ("22:00" → ["22", "0"]). */
export function digitRuns(s: string): string[] {
  return (normaliseDigits(s).match(/\d+/g) ?? []).map(canon)
}

export const NUMBER_WORDS_EN = [
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
]
// With the common spelling variants (पांच / पाँच, छह / छः / छे, पंद्रह / पन्द्रह).
export const NUMBER_WORDS_HI = [
  'एक', 'दो', 'तीन', 'चार', 'पांच', 'पाँच', 'छह', 'छः', 'छे', 'सात', 'आठ', 'नौ', 'दस',
  'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'पन्द्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस', 'बीस',
]
const WORDS = new Set([...NUMBER_WORDS_EN, ...NUMBER_WORDS_HI].map((w) => w.normalize('NFC')))

/** Number words in the text, as whole words ("someone" is fine, "no one" is not). */
export function numberWords(s: string): string[] {
  const tokens = s.normalize('NFC').toLowerCase().split(/[^\p{L}\p{M}]+/u)
  return [...new Set(tokens.filter((t) => WORDS.has(t)))]
}

export interface NumberCheck {
  ok: boolean
  /** Digit runs in the text that no allowed source holds. */
  bad_numbers: string[]
  /** Number words found (always a fail). */
  number_words: string[]
}

/** The set of digit runs the text may use, from any number of sources (strings, or values JSON-serialised). */
export function allowedRuns(sources: unknown[]): Set<string> {
  const out = new Set<string>()
  for (const s of sources) for (const r of digitRuns(typeof s === 'string' ? s : JSON.stringify(s) ?? '')) out.add(r)
  return out
}

export function checkNumbers(text: string, allowed: Set<string>): NumberCheck {
  const bad = [...new Set(digitRuns(text).filter((r) => !allowed.has(r)))]
  const words = numberWords(text)
  return { ok: bad.length === 0 && words.length === 0, bad_numbers: bad, number_words: words }
}

/** One line for a retry prompt or a trace: what failed. */
export function describeFail(c: NumberCheck): string {
  const parts: string[] = []
  if (c.bad_numbers.length) parts.push(`numbers not in the data: ${c.bad_numbers.join(', ')}`)
  if (c.number_words.length) parts.push(`number words: ${c.number_words.join(', ')}`)
  return parts.join('; ')
}
