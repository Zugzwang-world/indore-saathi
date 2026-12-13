// Beat 2's pieces (B18 TABLES, R91): a group of signals under its icon, its name and its question; and one read fact
// (where, when, what). Every name plain (cream, regular weight: never bright, bold or yellow); every value yellow (R91 [F]:
// "highlight in yellow all the pointers like the Monday no, yes, medium, the time slot, and don't highlight the text on the
// left"). A value is written once, as it is tonight. Every piece is a picture of `t`.
import { C } from '../../engine/kit'
import { RULE, RULE_HEAD, TONE, WEIGHT, Words, write } from '../../kit/plain'
import { HEAD, ICON, LINE_H, READ, SZ, type Group } from './lay'
import { GroupIcon } from './icons'
import { IN } from './cues'

/** One fact read off the card: a row of a small table, its label (quiet) and its value (plain), fading in together; the
 *  rule under it writes in with it. The table's top rule is drawn with the first row. */
export function Read({ i, label, value, t, at, dur, labelW }: { i: number; label: string; value: string; t: number; at: number; dur: number; labelW: number }) {
  const k = write(t, at, dur)
  if (k <= 0) return null
  const rh = READ.h / 3
  const y = READ.y + rh * i + rh / 2 + SZ.label * 0.36
  return (
    <g>
      {i === 0 && <line x1={READ.x} x2={READ.x + READ.w * k} y1={READ.y} y2={READ.y} stroke={RULE_HEAD} strokeWidth={2} />}
      <line x1={READ.x} x2={READ.x + READ.w * k} y1={READ.y + rh * (i + 1)} y2={READ.y + rh * (i + 1)} stroke={i === 2 ? RULE_HEAD : RULE} strokeWidth={i === 2 ? 2 : 1.5} />
      <Words x={READ.x} y={y} text={label} size={SZ.label} weight={WEIGHT.head} tone="quiet" o={k} pace="row" />
      <Words x={READ.x + labelW} y={y} text={value} size={SZ.label} tone="plain" o={k} pace="row" />
    </g>
  )
}

/** A group: its icon, name and question, a rule, then its signals one after another (each name plain, its value yellow). */
export function GroupView({ g, name, why, t, at, clock }: { g: Group; name: string; why: string; t: number; at: number; clock: string }) {
  if (t < at) return null
  const hk = write(t, at, IN.head)
  const rk = write(t, at + IN.rule, IN.ruleDur)
  const nx = g.x + ICON + 14
  return (
    <g>
      <GroupIcon id={g.id} x={g.x} y={g.y + 2} s={ICON} k={hk} at={clock} />
      <Words x={nx} y={g.y + HEAD.name} text={name} size={SZ.head} weight={WEIGHT.head} o={hk} />
      <Words x={g.x} y={g.y + HEAD.why} text={why} size={SZ.why} fill={C.muted} o={hk} />
      <line x1={g.x} x2={g.x + g.w * rk} y1={g.y + HEAD.rule} y2={g.y + HEAD.rule} stroke={RULE_HEAD} strokeWidth={2} />
      {g.sigs.map((s, j) => {
        const sa = at + IN.sig + j * IN.each
        const k = write(t, sa, IN.sigDur)
        if (k <= 0) return null
        return (
          <g key={s.key} opacity={k}>
            {j > 0 && <line x1={g.x} x2={g.x + g.w} y1={s.y - 30} y2={s.y - 30} stroke={RULE} strokeWidth={1.2} opacity={0.7} />}
            {s.lines.map((ln, li) => <Words key={li} x={g.x} y={s.y + li * LINE_H} text={ln} size={SZ.sig} weight={WEIGHT.body} fill={TONE.plain} pace="row" />)}
            <Words x={g.x + g.w} y={s.y + s.vLine * LINE_H} text={s.value} size={SZ.sig} weight={WEIGHT.head} anchor="end" fill={C.accent} pace="row" />
          </g>
        )
      })}
    </g>
  )
}
