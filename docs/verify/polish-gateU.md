# Gate U (B18, the final polish): the walk

- Made by `docs/verify/polish-gateU.mjs` (raw: polish-gateU-1920x1080.json, polish-gateU-1440x900.json, polish-gateU-1280x720.json, polish-gateU-390x844.json, polish-gateU-webkit-1440x900.json, polish-gateU-u6.json).
- URL: https://indore-saathi-git-polish-hrizzup.vercel.app; run 2026-12-13T17:50 UTC.
- Blocks from loop.json: 43 (summit 2, signals 7, history 4, tree 6, list 4, answers 4, crews 3, loop 6, economics 4, aim 3), then the closing page. round5 read from loop.figs.json round5 (through data.ts).

| Line | 1920x1080 | 1440x900 | 1280x720 | 390x844 | webkit-1440x900 | u6 |
| --- | --- | --- | --- | --- | --- | --- |
| U1 | **FAIL** (20 of 268) | **FAIL** (19 of 269) | **FAIL** (19 of 268) | pass (2) | **FAIL** (15 of 176) | n/a |
| U2 | **FAIL** (4 of 5) | **FAIL** (4 of 5) | **FAIL** (4 of 5) | **FAIL** (1 of 1) | n/a | n/a |
| U3 | **FAIL** (5 of 9) | **FAIL** (5 of 9) | **FAIL** (5 of 9) | n/a | n/a | n/a |
| U5 | **FAIL** (1 of 10) | **FAIL** (1 of 10) | **FAIL** (1 of 10) | pass (1) | n/a | **FAIL** (1 of 1) |
| U6 | n/a | n/a | n/a | n/a | n/a | **FAIL** (5 of 6) |
| U7 | pass (47) | pass (47) | pass (47) | pass (2) | pass (49) | pass (1) |

Not read by this walk (left to the eye or to other tools): U2's drawings (a highlighted signal name, a highlight on the answers screen before the sort, the strip as a drawing) by eye on every end frame at 1920x1080; U4 (`check.mjs`, `figs.py --check`, `rows_read.mjs`); U6's live turn, Reset live in the `demo` room and `/api/health` (the lead); U7's smoke, reduced motion, the frame budget and `git diff`; U8 (the reads). The SVG rest check leaves out elements that keep changing from 1.5 to 2.7 s (the ambient life) and late moves under 1 scene unit; a slow ambient change could hide there, and on the crowded street screens (the summit, the crews) a late move can be an ambient walker that rested from 1.5 to 2.7 s, more often when the sizes run in parallel (a starved frame loop looks still): read each FAIL's sample, or rerun one size with `--serial --sizes WxH --skip-doit --skip-u6`.

## 1920x1080: 30 FAIL of 339 checks

- **FAIL [U1] 1 three-reports: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 1579 elements at 300 ms, 1575 at 1.5 s; 1297 differ, 1080 keep changing to 2.7 s (ambient), 263 settled late, 261 of them by 1 unit or more (under 1 unit: the ambient life's jitter): g transform=translate(4 -184.0) rotate(-2.0 0 26) →  transform=translate(4 -184.0) rotate(8.0 0 26) | ellipse cx=-0.1 cy=-2.5 rx=30.5 ry=33.5 fill=#140D1A →  cx=-1.2 cy=-2.5 rx=30.5 ry=33.5 fill=#140D1A | ellipse cx=0
- **FAIL [U1] 2 one-chief: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 1950 elements at 300 ms, 1946 at 1.5 s; 1498 differ, 1665 keep changing to 2.7 s (ambient), 52 settled late, 50 of them by 1 unit or more (under 1 unit: the ambient life's jitter): g filter=url(#pr_r_37_) →  | path d=… -2.6Q2.1 -13.3 10.5 -2.6Q2.1 -8.6 -6.3 -2.6Z fill=#613928 →  | path d=… -123 H152 stroke=#FFF6DC stroke-width=2 opacity=0.7 →  | g transform=translate(628.0 739.6) scale(0.3391 0.33
- **FAIL [U1] 10 history-rows: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4550 ms from the press to held
- **FAIL [U1] 11 history-more: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 464 ms from the press to held
- **FAIL [U1] 12 history-length: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4555 ms from the press to held
- **FAIL [U1] 13 history-tonight: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4548 ms from the press to held
- **FAIL [U1] 24 answers-reports: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6460 ms from the press to held
- **FAIL [U1] 25 answers-fix: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6454 ms from the press to held
- **FAIL [U1] 26 answers-priority: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6455 ms from the press to held
- **FAIL [U1] 27 answers-sort: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 469 ms from the press to held
- **FAIL [U1] 28 crews-room: its motion at most 4,000 ms (window.__scene, rate 1)**: 5133 ms; 5149 ms from the press to held
- **FAIL [U1] 28 crews-room: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 3035 elements at 300 ms, 3035 at 1.5 s; 23 differ, 20 keep changing to 2.7 s (ambient), 4 settled late, 2 of them by 1 unit or more (under 1 unit: the ambient life's jitter): path d=… fill=#42416E →  d=… fill=#42416E | path d=… fill=#343257 →  d=… fill=#343257
- **FAIL [U1] 29 crews-ahead: its motion at most 4,000 ms (window.__scene, rate 1)**: 5134 ms; 5213 ms from the press to held
- **FAIL [U1] 29 crews-ahead: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 3251 elements at 300 ms, 3251 at 1.5 s; 76 differ, 89 keep changing to 2.7 s (ambient), 10 settled late, 6 of them by 1 unit or more (under 1 unit: the ambient life's jitter): path d=… fill=#42416E →  d=… fill=#42416E | path d=… fill=#42416E →  d=… fill=#42416E | path d=… fill=#343257 →  d=… fill=#343257 | path d=… fill=#42416E →  d=… fill=#42416E
- **FAIL [U1] 30 crews-citizen: its motion at most 4,000 ms (window.__scene, rate 1)**: 5133 ms; 5183 ms from the press to held
- **FAIL [U1] 30 crews-citizen: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 3329 elements at 300 ms, 3329 at 1.5 s; 102 differ, 116 keep changing to 2.7 s (ambient), 5 settled late, 2 of them by 1 unit or more (under 1 unit: the ambient life's jitter): path d=… fill=#42416E →  d=… fill=#42416E | path d=… fill=#343257 →  d=… fill=#343257
- **FAIL [U1] 37 econ-figure: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4895 ms from the press to held
- **FAIL [U1] 38 econ-hears: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4279 ms from the press to held
- **FAIL [U1] 39 econ-thinks: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4246 ms from the press to held
- **FAIL [U1] 40 econ-speaks: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4245 ms from the press to held
- **FAIL [U2] none of the removed words on any block's end frame (19 patterns)**: "changed by this report" on signals-calendar: "…ts out nearby | 0 | Bright: | changed by this report. | 18 signals for the models …"; "Bright:" legend on signals-calendar: "…0% Street lights out nearby 0 Bright: changed by this report. 18 signals fo…"; "changed by this report" on signals-now: "…ts out nearby | 0 | Bright: | changed by this report. | 18 signals for the models …"; "Bright:" legend o
- **FAIL [U2] no "→" between two values on the signals screen**: signals-weather: "…his time, since yesterday | 0 | → 1 | Reports here at this time, …"; signals-calendar: "…his time, since yesterday | 0 | → 1 | Reports here at this time, …"; signals-now: "…his time, since yesterday | 0 | → 1 | Reports here at this time, …"
- **FAIL [U2] no "BCC" on the answers and crews screens**: answers-reports: "… tonight? | Hours | to fix? | BCC Food Court | Looks real | San…"; answers-fix: "… | 1.853 × 2 × 1.2 = | 4.45 | BCC Food Court | Looks real | San…"; answers-priority: "… | 1.853 × 2 × 1.2 = | 4.45 | BCC Food Court | Looks real | San…"; answers-sort: "… | 1.853 × 2 × 1.2 = | 4.45 | BCC Food Court | Looks real | San…"; crews-room: "… 21:00–24:00 | 7.2 h | 4.45 | BCC Food Court | S
- **FAIL [U2] 2.6 s only on the economics screen, from the Hears block**: on econ-figure, econ-hears, econ-thinks, econ-speaks; wrong: econ-figure
- **FAIL [U3] the answers screen from its priority block shows round5's ten priorities at two decimals (4.45, 0.49, 1.11, 0.42, 4.73, 0.34, 0.36, 0.67, 3.08, 4.66)**: answers-priority missing 0.42, 0.34, 3.08, 4.66; answers-sort missing 0.42, 0.34
- **FAIL [U3] the answers screen shows round5's reports expected at three decimals (1.853, 0.203, 0.277, 0.105, 1.578, 0.113, 0.181, 0.223, 1.285, 2.331)**: answers-reports missing 1.853, 0.277, 0.105, 1.578, 0.113, 0.181, 0.223, 1.285, 2.331; answers-fix missing 0.105, 1.578, 0.113, 0.181, 0.223, 1.285, 2.331; answers-priority missing 0.105, 0.113, 2.331; answers-sort missing 0.105, 0.113
- **FAIL [U3] the crews screen's end frame keeps each row's priority**: missing 0.42, 0.34
- **FAIL [U3] the loop's Models card writes 0.203 (round5 bins.after)**: 2 23 1 161 7 196 30 214 60 222 560 90
- **FAIL [U3] the economics end frame (econ-speaks) writes the figure and its parts**: missing 1.32, 0.07, 0.90, 0.35
- **FAIL [U5] "Sample photo" on the signals screen**: missing on signals-report, signals-read, signals-recent, signals-time, signals-weather, signals-calendar, signals-now
- info [U1] the walk, press by press (for the record): 1 three-reports →: starts, plays to its end (3960 ms at rate 1, 5317 ms wall) || 2 one-chief →: starts, plays to its end (3900 ms at rate 1, 4133 ms wall) || 3 signals-report PgDn: starts, plays to its end (1600 ms at rate 1, 1608 ms wall) || 4 signals-read →: starts, plays to its end (1600 ms at rate 1, 1656 ms wall) || 5 signals-recent →: starts, plays to its end (1600 ms at rate 1, 1672 ms wall) || 6 signals-time PgDn: starts, plays to its end (1600 ms at rate 1, 1614 ms wall) || 7 signals-we
- info [U3] every figure string on those end frames (for the eye and the number check): tree-q1: 1 9 7 || tree-q2: 1 2 9 7 10 28 4 || tree-q3: 1 2 3 9 7 10 28 4 || tree-q4: 1 2 3 4 9 7 10 28 || tree-q5: 1 2 3 4 5 9 7 10 28 || tree-answer: 1 2 3 4 5 9 7 10 28 0.203 18 00 21 0.180 || list-arrive: 0.203 || list-severity: 0.203 2 5 4 3 || list-priority: 0.203 2 1.2 0.49 0.36 5 4 3 || list-climb: 0.203 2 1.2 0.49 0.36 24 69 45 5 4 3 43 06 00 10 0.50 44 14 46 21 0.48 47 67 18 68 70 0.35 || answers-reports: 2 18 00 21 0.203 7.2 || answers-fix: 2 21 00 24 1.853 7.2 1.2 4.45 18 0.203 0.49 0

## 1440x900: 29 FAIL of 340 checks

- **FAIL [U1] 1 three-reports: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 1581 elements at 300 ms, 1581 at 1.5 s; 398 differ, 1166 keep changing to 2.7 s (ambient), 31 settled late, 1 of them by 1 unit or more (under 1 unit: the ambient life's jitter): path d=… fill=#D1C9C2 →  d=… fill=#D1C9C2
- **FAIL [U1] 2 one-chief: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 1950 elements at 300 ms, 1934 at 1.5 s; 1590 differ, 1713 keep changing to 2.7 s (ambient), 10 settled late, 8 of them by 1 unit or more (under 1 unit: the ambient life's jitter): g filter=url(#pr_r_37_) →  | ellipse cx=1.0 cy=1 rx=28.5 ry=32 fill=#754E41 →  | ellipse cx=2.4 cy=1 rx=28.5 ry=32 fill=#4F312B →  | g filter=url(#pc_r_39_) → 
- **FAIL [U1] 10 history-rows: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4534 ms from the press to held
- **FAIL [U1] 11 history-more: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 462 ms from the press to held
- **FAIL [U1] 12 history-length: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4559 ms from the press to held
- **FAIL [U1] 13 history-tonight: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4546 ms from the press to held
- **FAIL [U1] 24 answers-reports: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6474 ms from the press to held
- **FAIL [U1] 25 answers-fix: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6441 ms from the press to held
- **FAIL [U1] 26 answers-priority: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6474 ms from the press to held
- **FAIL [U1] 27 answers-sort: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 481 ms from the press to held
- **FAIL [U1] 28 crews-room: its motion at most 4,000 ms (window.__scene, rate 1)**: 5133 ms; 5186 ms from the press to held
- **FAIL [U1] 28 crews-room: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 3035 elements at 300 ms, 3035 at 1.5 s; 24 differ, 19 keep changing to 2.7 s (ambient), 5 settled late, 2 of them by 1 unit or more (under 1 unit: the ambient life's jitter): path d=… fill=#42416E →  d=… fill=#42416E | path d=… fill=#343257 →  d=… fill=#343257
- **FAIL [U1] 29 crews-ahead: its motion at most 4,000 ms (window.__scene, rate 1)**: 5134 ms; 5204 ms from the press to held
- **FAIL [U1] 29 crews-ahead: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 3251 elements at 300 ms, 3251 at 1.5 s; 71 differ, 92 keep changing to 2.7 s (ambient), 10 settled late, 5 of them by 1 unit or more (under 1 unit: the ambient life's jitter): path d=… fill=#42416E →  d=… fill=#42416E | path d=… fill=#42416E →  d=… fill=#42416E | path d=… fill=#343257 →  d=… fill=#343257 | path d=… fill=#42416E →  d=… fill=#42416E
- **FAIL [U1] 30 crews-citizen: its motion at most 4,000 ms (window.__scene, rate 1)**: 5133 ms; 5166 ms from the press to held
- **FAIL [U1] 37 econ-figure: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4466 ms from the press to held
- **FAIL [U1] 38 econ-hears: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4319 ms from the press to held
- **FAIL [U1] 39 econ-thinks: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4247 ms from the press to held
- **FAIL [U1] 40 econ-speaks: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4240 ms from the press to held
- **FAIL [U2] none of the removed words on any block's end frame (19 patterns)**: "changed by this report" on signals-calendar: "…ts out nearby | 0 | Bright: | changed by this report. | 18 signals for the models …"; "Bright:" legend on signals-calendar: "…0% Street lights out nearby 0 Bright: changed by this report. 18 signals fo…"; "changed by this report" on signals-now: "…ts out nearby | 0 | Bright: | changed by this report. | 18 signals for the models …"; "Bright:" legend o
- **FAIL [U2] no "→" between two values on the signals screen**: signals-weather: "…his time, since yesterday | 0 | → 1 | Reports here at this time, …"; signals-calendar: "…his time, since yesterday | 0 | → 1 | Reports here at this time, …"; signals-now: "…his time, since yesterday | 0 | → 1 | Reports here at this time, …"
- **FAIL [U2] no "BCC" on the answers and crews screens**: answers-reports: "… tonight? | Hours | to fix? | BCC Food Court | Looks real | San…"; answers-fix: "… | 1.853 × 2 × 1.2 = | 4.45 | BCC Food Court | Looks real | San…"; answers-priority: "… | 1.853 × 2 × 1.2 = | 4.45 | BCC Food Court | Looks real | San…"; answers-sort: "… | 1.853 × 2 × 1.2 = | 4.45 | BCC Food Court | Looks real | San…"; crews-room: "… 21:00–24:00 | 7.2 h | 4.45 | BCC Food Court | S
- **FAIL [U2] 2.6 s only on the economics screen, from the Hears block**: on econ-figure, econ-hears, econ-thinks, econ-speaks; wrong: econ-figure
- **FAIL [U3] the answers screen from its priority block shows round5's ten priorities at two decimals (4.45, 0.49, 1.11, 0.42, 4.73, 0.34, 0.36, 0.67, 3.08, 4.66)**: answers-priority missing 0.42, 0.34, 3.08, 4.66; answers-sort missing 0.42, 0.34
- **FAIL [U3] the answers screen shows round5's reports expected at three decimals (1.853, 0.203, 0.277, 0.105, 1.578, 0.113, 0.181, 0.223, 1.285, 2.331)**: answers-reports missing 1.853, 0.277, 0.105, 1.578, 0.113, 0.181, 0.223, 1.285, 2.331; answers-fix missing 0.105, 1.578, 0.113, 0.181, 0.223, 1.285, 2.331; answers-priority missing 0.105, 0.113, 2.331; answers-sort missing 0.105, 0.113
- **FAIL [U3] the crews screen's end frame keeps each row's priority**: missing 0.42, 0.34
- **FAIL [U3] the loop's Models card writes 0.203 (round5 bins.after)**: 2 23 1 161 7 196 30 214 60 222 560 90
- **FAIL [U3] the economics end frame (econ-speaks) writes the figure and its parts**: missing 1.32, 0.07, 0.90, 0.35
- **FAIL [U5] "Sample photo" on the signals screen**: missing on signals-report, signals-read, signals-recent, signals-time, signals-weather, signals-calendar, signals-now
- info [U1] the walk, press by press (for the record): 1 three-reports →: starts, plays to its end (3960 ms at rate 1, 4945 ms wall) || 2 one-chief →: starts, plays to its end (3900 ms at rate 1, 3983 ms wall) || 3 signals-report PgDn: starts, plays to its end (1600 ms at rate 1, 1639 ms wall) || 4 signals-read →: starts, plays to its end (1600 ms at rate 1, 1647 ms wall) || 5 signals-recent →: starts, plays to its end (1600 ms at rate 1, 1624 ms wall) || 6 signals-time PgDn: starts, plays to its end (1600 ms at rate 1, 1661 ms wall) || 7 signals-we
- info [U3] every figure string on those end frames (for the eye and the number check): tree-q1: 1 9 7 || tree-q2: 1 2 9 7 10 28 4 || tree-q3: 1 2 3 9 7 10 28 4 || tree-q4: 1 2 3 4 9 7 10 28 || tree-q5: 1 2 3 4 5 9 7 10 28 || tree-answer: 1 2 3 4 5 9 7 10 28 0.203 18 00 21 0.180 || list-arrive: 0.203 || list-severity: 0.203 2 5 4 3 || list-priority: 0.203 2 1.2 0.49 0.36 5 4 3 || list-climb: 0.203 2 1.2 0.49 0.36 24 69 45 5 4 3 43 06 00 10 0.50 44 14 46 21 0.48 47 67 18 68 70 0.35 || answers-reports: 2 18 00 21 0.203 7.2 || answers-fix: 2 21 00 24 1.853 7.2 1.2 4.45 18 0.203 0.49 0

## 1280x720: 29 FAIL of 339 checks

- **FAIL [U1] 1 three-reports: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 1581 elements at 300 ms, 1581 at 1.5 s; 393 differ, 1143 keep changing to 2.7 s (ambient), 27 settled late, 1 of them by 1 unit or more (under 1 unit: the ambient life's jitter): path d=… fill=#D1C9C2 →  d=… fill=#D1C9C2
- **FAIL [U1] 2 one-chief: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 1950 elements at 300 ms, 1946 at 1.5 s; 1583 differ, 1719 keep changing to 2.7 s (ambient), 3 settled late, 1 of them by 1 unit or more (under 1 unit: the ambient life's jitter): ellipse cx=1.7 cy=1 rx=28.5 ry=32 fill=#734936 → 
- **FAIL [U1] 10 history-rows: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4538 ms from the press to held
- **FAIL [U1] 11 history-more: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 467 ms from the press to held
- **FAIL [U1] 12 history-length: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4531 ms from the press to held
- **FAIL [U1] 13 history-tonight: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4559 ms from the press to held
- **FAIL [U1] 24 answers-reports: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6488 ms from the press to held
- **FAIL [U1] 25 answers-fix: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6464 ms from the press to held
- **FAIL [U1] 26 answers-priority: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6478 ms from the press to held
- **FAIL [U1] 27 answers-sort: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 482 ms from the press to held
- **FAIL [U1] 28 crews-room: its motion at most 4,000 ms (window.__scene, rate 1)**: 5133 ms; 5200 ms from the press to held
- **FAIL [U1] 28 crews-room: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 3035 elements at 300 ms, 3035 at 1.5 s; 24 differ, 19 keep changing to 2.7 s (ambient), 5 settled late, 2 of them by 1 unit or more (under 1 unit: the ambient life's jitter): path d=… fill=#42416E →  d=… fill=#42416E | path d=… fill=#343257 →  d=… fill=#343257
- **FAIL [U1] 29 crews-ahead: its motion at most 4,000 ms (window.__scene, rate 1)**: 5134 ms; 5195 ms from the press to held
- **FAIL [U1] 29 crews-ahead: nothing moves after it lands (the scene SVG at 300 ms and 1,500 ms; the ambient life left out)**: 3245 elements at 300 ms, 3251 at 1.5 s; 652 differ, 92 keep changing to 2.7 s (ambient), 562 settled late, 562 of them by 1 unit or more (under 1 unit: the ambient life's jitter): path d=… fill=#42416E →  d=… fill=#42416E | path d=… -2.6Q-2.1 -13.3 6.2 -2.6Q-2.1 -3.6 -10.5 -2.6Z fill=#794B35 →  | path d=… -15.5Q19.0 -18.7 25.8 -15.5 fill=none stroke=#140D1A stroke-width=3.2 stroke-linecap=round → 
- **FAIL [U1] 30 crews-citizen: its motion at most 4,000 ms (window.__scene, rate 1)**: 5133 ms; 5165 ms from the press to held
- **FAIL [U1] 37 econ-figure: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4311 ms from the press to held
- **FAIL [U1] 38 econ-hears: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4260 ms from the press to held
- **FAIL [U1] 39 econ-thinks: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4234 ms from the press to held
- **FAIL [U1] 40 econ-speaks: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4241 ms from the press to held
- **FAIL [U2] none of the removed words on any block's end frame (19 patterns)**: "changed by this report" on signals-calendar: "…ts out nearby | 0 | Bright: | changed by this report. | 18 signals for the models …"; "Bright:" legend on signals-calendar: "…0% Street lights out nearby 0 Bright: changed by this report. 18 signals fo…"; "changed by this report" on signals-now: "…ts out nearby | 0 | Bright: | changed by this report. | 18 signals for the models …"; "Bright:" legend o
- **FAIL [U2] no "→" between two values on the signals screen**: signals-weather: "…his time, since yesterday | 0 | → 1 | Reports here at this time, …"; signals-calendar: "…his time, since yesterday | 0 | → 1 | Reports here at this time, …"; signals-now: "…his time, since yesterday | 0 | → 1 | Reports here at this time, …"
- **FAIL [U2] no "BCC" on the answers and crews screens**: answers-reports: "… tonight? | Hours | to fix? | BCC Food Court | Looks real | San…"; answers-fix: "… | 1.853 × 2 × 1.2 = | 4.45 | BCC Food Court | Looks real | San…"; answers-priority: "… | 1.853 × 2 × 1.2 = | 4.45 | BCC Food Court | Looks real | San…"; answers-sort: "… | 1.853 × 2 × 1.2 = | 4.45 | BCC Food Court | Looks real | San…"; crews-room: "… 21:00–24:00 | 7.2 h | 4.45 | BCC Food Court | S
- **FAIL [U2] 2.6 s only on the economics screen, from the Hears block**: on econ-figure, econ-hears, econ-thinks, econ-speaks; wrong: econ-figure
- **FAIL [U3] the answers screen from its priority block shows round5's ten priorities at two decimals (4.45, 0.49, 1.11, 0.42, 4.73, 0.34, 0.36, 0.67, 3.08, 4.66)**: answers-priority missing 0.42, 0.34, 3.08, 4.66; answers-sort missing 0.42, 0.34
- **FAIL [U3] the answers screen shows round5's reports expected at three decimals (1.853, 0.203, 0.277, 0.105, 1.578, 0.113, 0.181, 0.223, 1.285, 2.331)**: answers-reports missing 1.853, 0.277, 0.105, 1.578, 0.113, 0.181, 0.223, 1.285, 2.331; answers-fix missing 0.105, 1.578, 0.113, 0.181, 0.223, 1.285, 2.331; answers-priority missing 0.105, 0.113, 2.331; answers-sort missing 0.105, 0.113
- **FAIL [U3] the crews screen's end frame keeps each row's priority**: missing 0.42, 0.34
- **FAIL [U3] the loop's Models card writes 0.203 (round5 bins.after)**: 2 23 1 161 7 196 30 214 60 222 560 90
- **FAIL [U3] the economics end frame (econ-speaks) writes the figure and its parts**: missing 1.32, 0.07, 0.90, 0.35
- **FAIL [U5] "Sample photo" on the signals screen**: missing on signals-report, signals-read, signals-recent, signals-time, signals-weather, signals-calendar, signals-now
- info [U1] the walk, press by press (for the record): 1 three-reports →: starts, plays to its end (3960 ms at rate 1, 4471 ms wall) || 2 one-chief →: starts, plays to its end (3900 ms at rate 1, 3970 ms wall) || 3 signals-report PgDn: starts, plays to its end (1600 ms at rate 1, 1644 ms wall) || 4 signals-read →: starts, plays to its end (1600 ms at rate 1, 1614 ms wall) || 5 signals-recent →: starts, plays to its end (1600 ms at rate 1, 1628 ms wall) || 6 signals-time PgDn: starts, plays to its end (1600 ms at rate 1, 1632 ms wall) || 7 signals-we
- info [U3] every figure string on those end frames (for the eye and the number check): tree-q1: 1 9 7 || tree-q2: 1 2 9 7 10 28 4 || tree-q3: 1 2 3 9 7 10 28 4 || tree-q4: 1 2 3 4 9 7 10 28 || tree-q5: 1 2 3 4 5 9 7 10 28 || tree-answer: 1 2 3 4 5 9 7 10 28 0.203 18 00 21 0.180 || list-arrive: 0.203 || list-severity: 0.203 2 5 4 3 || list-priority: 0.203 2 1.2 0.49 0.36 5 4 3 || list-climb: 0.203 2 1.2 0.49 0.36 24 69 45 5 4 3 43 06 00 10 0.50 44 14 46 21 0.48 47 67 18 68 70 0.35 || answers-reports: 2 18 00 21 0.203 7.2 || answers-fix: 2 21 00 24 1.853 7.2 1.2 4.45 18 0.203 0.49 0

## 390x844: 1 FAIL of 6 checks

- **FAIL [U2] phone: none of the removed words in chapter 6's list**: "changed by this report": "…t lights out nearby 0 Bright: changed by this report. 18 signals for the models 3 …"; "Bright:" legend: "…0% Street lights out nearby 0 Bright: changed by this report. 18 signals fo…"; "of 560": "… 23 1 161 7 196 30 214 60 222 of 560 90 days of history The loop, …"; "More history, better forecasts": "…owing Jam at Gate 2 Dark road More history, better forecasts trouble 

## webkit-1440x900: 15 FAIL of 225 checks

- **FAIL [U1] 10 history-rows: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4535 ms from the press to held
- **FAIL [U1] 11 history-more: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4547 ms from the press to held
- **FAIL [U1] 12 history-length: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4522 ms from the press to held
- **FAIL [U1] 13 history-tonight: its motion at most 4,000 ms (window.__scene, rate 1)**: 4500 ms; 4541 ms from the press to held
- **FAIL [U1] 24 answers-reports: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6477 ms from the press to held
- **FAIL [U1] 25 answers-fix: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6490 ms from the press to held
- **FAIL [U1] 26 answers-priority: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6463 ms from the press to held
- **FAIL [U1] 27 answers-sort: its motion at most 4,000 ms (window.__scene, rate 1)**: 6425 ms; 6475 ms from the press to held
- **FAIL [U1] 28 crews-room: its motion at most 4,000 ms (window.__scene, rate 1)**: 5133 ms; 10088 ms from the press to held
- **FAIL [U1] 29 crews-ahead: its motion at most 4,000 ms (window.__scene, rate 1)**: 5134 ms; 8734 ms from the press to held
- **FAIL [U1] 30 crews-citizen: its motion at most 4,000 ms (window.__scene, rate 1)**: 5133 ms; 8589 ms from the press to held
- **FAIL [U1] 37 econ-figure: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4543 ms from the press to held
- **FAIL [U1] 38 econ-hears: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4256 ms from the press to held
- **FAIL [U1] 39 econ-thinks: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4238 ms from the press to held
- **FAIL [U1] 40 econ-speaks: its motion at most 4,000 ms (window.__scene, rate 1)**: 4200 ms; 4446 ms from the press to held
- info [U1] the walk, press by press (for the record): 1 three-reports →: starts, plays to its end (3960 ms at rate 1, 5556 ms wall) || 2 one-chief →: starts, plays to its end (3900 ms at rate 1, 4172 ms wall) || 3 signals-report PgDn: starts, plays to its end (1600 ms at rate 1, 1712 ms wall) || 4 signals-read →: starts, plays to its end (1600 ms at rate 1, 1611 ms wall) || 5 signals-recent →: starts, plays to its end (1600 ms at rate 1, 1626 ms wall) || 6 signals-time PgDn: starts, plays to its end (1600 ms at rate 1, 1614 ms wall) || 7 signals-we

## u6: 6 FAIL of 8 checks

- **FAIL [U6] the rail's "Reset" button: the chat empties, the chapter stays (3), the page does not reload, under 2 s**: NO visible "Reset" button; 1 citizen bubble(s) before; after: 1; chapter 3 at the window's middle true; url same; page not reloaded (a window marker survived); never emptied
- **FAIL [U6] Shift+R (outside a field): the chat empties, the chapter stays (3), under 2 s**: 2 citizen bubble(s) before; after: 2; chapter 3 at the window's middle true; never emptied
- **FAIL [U6] Shift+F from the recorded run goes live (mock=1 leaves the URL, "Recorded" goes), on the same chapter**: before: /?mock=1&chapter=3 tag false; after: /?mock=1&chapter=3 tag false; chapter 3 at the window's middle true
- **FAIL [U6] Shift+F again comes back (mock=1 in the URL, the "Recorded" tag shows), on the same chapter**: /?mock=1&chapter=3; tag false; chapter 3 at the window's middle true
- **FAIL [U5] "Recorded" shows in a recorded run (?mock=1)**: on load with mock=1: false; after coming back: false
- **FAIL [U6] the stall line "Slow connection. Shift+F plays the recorded run." shows when /api/turn is held 12 s (not before 6 s)**: sent a text turn; /api/turn requests held: 2; at 6 s: not shown; shown at never (16 s)
