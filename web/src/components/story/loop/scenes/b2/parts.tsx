// Beat 2's pieces (B15 SIG), all from the plain kit: a chip of what Claude read, a group of signals under its heading and
// its reason, a changed value as "before → after". Words, numbers and rules only; every piece is a picture of `t`.
import { C } from '../../engine/kit'
import { alpha } from '../../art'
import { Cell, RULE, RULE_HEAD, TONE, WEIGHT, Words, write } from '../../kit/plain'
import { CHIPS, HEAD_AT, IN, SZ, mw, type Group, type Sig } from './lay'

/** A value the report changed: the old value quiet, then " → new" writes in, bright. Right-aligned at `x`. Widths are
 *  Nunito's own, so "44%" and its arrow never touch (the kit's Change places by est(), which runs short on "%"). */
export function Shift({ x, y, before, after, t, at }: { x: number; y: number; before: string; after: string; t: number; at: number }) {
  // SVG drops a text's leading space, so the arrow is placed after the space's width, not written with it
  const tail = `→ ${after}`
  const x0 = x - mw(`${before} ${tail}`, SZ.sig, true)
  return (
    <g>
      <Words x={x0} y={y} text={before} size={SZ.sig} weight={WEIGHT.head} tone="quiet" o={write(t, at - 200, 250)} />
      <Cell t={t} at={at} dur={450} x={x0 + mw(`${before} `, SZ.sig, true)} y={y} text={tail} w={mw(tail, SZ.sig, true)} size={SZ.sig} weight={WEIGHT.head} tone="bright" />
    </g>
  )
}

/** One fact Claude read off the card: "Where" and its value, in a plain ruled box that slides out from under the card. */
export function Chip({ i, label, value, w, labelW, t, at, words = 350, fade = 250, pace }: { i: number; label: string; value: string; w: number; labelW: number; t: number; at: number; words?: number; fade?: number; pace?: 'row' }) {
  // B16: the box slides out (over `words` ms), then its label and value fade in together: one landing (the pacing rule)
  const k = write(t, at, words)
  if (k <= 0) return null
  const x = CHIPS.x - 140 * (1 - k)
  const y = CHIPS.y0 + i * CHIPS.pitch
  const base = y + CHIPS.h * 0.68
  const wk = write(t, at + words, fade)
  return (
    <g opacity={Math.min(1, k * 1.6)}>
      <rect x={x} y={y} width={w} height={CHIPS.h} rx={12} fill={alpha(C.fg, 0.06)} stroke={RULE_HEAD} strokeWidth={2} />
      <Words x={x + CHIPS.pad} y={base} text={label} size={SZ.chip} weight={WEIGHT.head} tone="quiet" o={wk} pace={pace} />
      <Words x={x + CHIPS.pad + labelW + 16} y={base} text={value} size={SZ.chip} o={wk} pace={pace} />
    </g>
  )
}

/** One signal: its name (wrapped if it must), its value right-aligned on the line `vLine`. */
function Signal({ s, g, t, at }: { s: Sig; g: Group; t: number; at: number }) {
  const tone = s.changed ? 'bright' : 'quiet'
  const vy = s.y + s.vLine * 36
  const right = g.x + g.w
  return (
    <g>
      {s.lines.map((ln, j) => (
        <Cell key={j} t={t} at={at + j * 80} dur={IN.write} x={g.x} y={s.y + j * 36} text={ln} w={mw(ln, SZ.sig)} size={SZ.sig} tone={tone} weight={s.changed ? WEIGHT.head : WEIGHT.body} />
      ))}
      {s.changed && s.before !== undefined
        ? <Shift x={right} y={vy} before={s.before} after={s.value} t={t} at={at + IN.arrow} />
        : <Cell t={t} at={at + 100} dur={IN.write} x={right} y={vy} text={s.value} w={mw(s.value, SZ.sig, true)} size={SZ.sig} weight={WEIGHT.head} anchor="end" fill={alpha(C.fg, 0.72)} />}
    </g>
  )
}

/** A group: its name, the reason its signals exist (R64), a rule, then its signals one after another. */
export function GroupView({ g, name, why, t, at, fade = 300 }: { g: Group; name: string; why: string; t: number; at: number; fade?: number }) {
  if (t < at) return null
  const rk = write(t, at + IN.rule, 500)
  // B16: the name and its reason fade in together (one landing, a row of the signals table: data-pace="row"); the
  // signals write after it and are read on the hold, as table cells (data-pace="off")
  const hk = write(t, at, fade)
  return (
    <g>
      {/* B16 round 2: the five names land as one (text, their read time); the question under each is read on the hold */}
      <Words x={g.x} y={g.y + HEAD_AT.name} text={name} size={SZ.head} weight={WEIGHT.head} o={hk} />
      <Words x={g.x} y={g.y + HEAD_AT.why} text={why} size={SZ.why} fill={C.muted} o={hk} pace="off" />
      <line x1={g.x} x2={g.x + g.w * rk} y1={g.y + HEAD_AT.rule} y2={g.y + HEAD_AT.rule} stroke={RULE_HEAD} strokeWidth={2} />
      <g data-pace="off">
        {g.sigs.map((s, j) => (
          <g key={s.key}>
            {j > 0 && <line x1={g.x} x2={g.x + g.w * write(t, at + IN.sig + j * IN.each - 100, 300)} y1={s.y - 30} y2={s.y - 30} stroke={RULE} strokeWidth={1.2} opacity={0.6} />}
            <Signal s={s} g={g} t={t} at={at + IN.sig + j * IN.each} />
          </g>
        ))}
      </g>
    </g>
  )
}

/** A line whose part before the first ":" (or the first sentence) is set apart: "Bright:" bright, the rest quiet. */
export function Legend({ x, y, text, t, at, dur = 500 }: { x: number; y: number; text: string; t: number; at: number; dur?: number }) {
  // B16: both parts fade in together (one landing)
  const k = write(t, at, dur)
  const c = text.indexOf(':')
  if (c < 0) return <Words x={x} y={y} text={text} size={SZ.sig} tone="quiet" o={k} />
  const a = text.slice(0, c + 1), b = text.slice(c + 1).trim()
  return (
    <g>
      <Words x={x} y={y} text={a} size={SZ.sig} weight={WEIGHT.head} tone="bright" o={k} />
      <Words x={x + mw(`${a} `, SZ.sig, true)} y={y} text={b} size={SZ.sig} fill={TONE.plain} o={k} />
    </g>
  )
}
