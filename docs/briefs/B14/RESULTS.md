# B14 reference reads: what the files say about a summit night at BCC

Run by the thinking partner on 9 Dec 2026 against main at `26547ab`, on Linux with the model's pinned versions (lightgbm 4.7.0, numpy 2.5.5, scikit-learn 1.9.1) and Node 22. Both reads change nothing. FIGS runs them again on the Mac and the code reads its own output, never this page. If the Mac's numbers differ from these in the first decimal, say so in the log and use the Mac's.

## 1. The checkpoint models: `uv run docs/briefs/B14/summit_models.py`

```
sim: 20155 reports. BCC event days in the whole history, by size: {'1': 14, '2': 10, '3': 3}

day 1: parity: hits 23 of 560; Rang Panchami, Sanitation, 21-24: 1.3 against a usual 1.3, 1.0 times
day 1: BCC event nights inside its training days: {'all': 1, '1': 1, '2': 0, '3': 0}
  event_ops     a usual evening  0.05 | the event evening  1.12 ( 5.6 times, peak 18-21) | and one light out on the parking road  1.12 (1.0 times the same evening)
  sanitation    a usual evening  1.01 | the event evening  1.01 ( 1.0 times, peak 21-24) | and one light out on the parking road  1.01 (1.0 times the same evening)
  traffic       a usual evening  0.14 | the event evening  0.09 ( 0.4 times, peak 18-21) | and one light out on the parking road  0.09 (0.4 times the same evening)
  women_safety  a usual evening  0.19 | the event evening  0.48 ( 2.4 times, peak 21-24) | and one light out on the parking road  0.48 (1.0 times the same evening)
  streetlights  a usual evening  0.41 | the event evening  0.41 ( 1.0 times, peak 21-24) | and one light out on the parking road  0.41 (1.0 times the same evening)

day 90: parity: hits 222 of 560; Rang Panchami, Sanitation, 21-24: 55.2 against a usual 10.8, 5.1 times
day 90: BCC event nights inside its training days: {'all': 13, '1': 7, '2': 3, '3': 3}
  event_ops     a usual evening  1.55 | the event evening 19.46 (12.6 times, peak 18-21) | and one light out on the parking road 19.46 (1.0 times the same evening)
  sanitation    a usual evening  0.33 | the event evening  0.63 ( 1.9 times, peak 18-21) | and one light out on the parking road  0.63 (1.0 times the same evening)
  traffic       a usual evening  0.11 | the event evening  0.30 ( 1.5 times, peak 21-24) | and one light out on the parking road  0.30 (1.0 times the same evening)
  women_safety  a usual evening  0.34 | the event evening  0.47 ( 1.4 times, peak 21-24) | and one light out on the parking road  0.89 (1.9 times the same evening)
  streetlights  a usual evening  1.02 | the event evening  1.24 ( 1.2 times, peak 21-24) | and one light out on the parking road  1.31 (1.1 times the same evening)

the simulated history itself, reports at BCC's four places over 18:00 to 24:00, mean per evening:
  event_ops     no event  1.24 | small  7.21 | medium 12.00 | large 29.33
  sanitation    no event  0.35 | small  0.93 | medium  1.60 | large  2.00
  traffic       no event  0.05 | small  0.21 | medium  0.20 | large  0.00
  women_safety  no event  0.36 | small  0.64 | medium  1.40 | large  0.00
  streetlights  no event  1.28 | small  0.43 | medium  1.70 | large  1.00
```

Parity holds: the day-1 and day-90 lines reproduce `decisions.json` (1.0; 55.2, 10.8, 5.1) and the curve (23 and 222 of 560).

## 2. The site's own forecast for the evening: `node --experimental-strip-types --no-warnings docs/briefs/B14/summit_room.mjs`

```

The bins at the BCC food court are overflowing.
  19:10 at BCC Food Court; agents sanitation; slot 18-21
  moved: c1 0 to 1, c7 0 to 1, c14 2 to 3, c28 3 to 4, c7_place 1 to 2, backlog 0 to 1, verified_28d 0.44 to 0.4, backlog_agent 3 to 4
  chance 0.17 to 0.18; place on the chief's list 69 to 45

Cars are stuck at BCC Gate 2. Nothing is moving.
  21:40 at BCC Gate 2; agents traffic; slot 21-24
  moved: c1 0 to 1, c7 0 to 1, c14 0 to 1, c28 0 to 1, c7_place 0 to 1, backlog 0 to 1, backlog_agent 0 to 1
  chance 0.01 to 0.04; place on the chief's list 1258 to 208

Street lights are off on the BCC parking road. It feels unsafe to walk.
  22:05 at BCC Parking Road; agents women_safety + streetlights; slot 21-24
  moved: c1 0 to 1, c7 0 to 1, c14 0 to 1, c28 0 to 1, c7_place 0 to 1, backlog 0 to 1, lights_out 0 to 1, backlog_agent 1 to 2
  chance 0.03 to 0.06; place on the chief's list 330 to 102

tonight, no summit on the calendar: Rajwada food stalls (garbage, 21-24) 0.84 | Rajendra Nagar (road, 18-21) 0.79 | Sarafa Bazaar (garbage, 21-24) 0.75 | Bengali Square (safety, 21-24) 0.72 | Choithram Mandi (road, 18-21) 0.58
tonight, the summit on the calendar: Brilliant Convention Centre (crowd, 18-21) 0.9 | Rajwada food stalls (garbage, 21-24) 0.84 | Rajendra Nagar (road, 18-21) 0.79 | Sarafa Bazaar (garbage, 21-24) 0.75 | Bengali Square (safety, 21-24) 0.72
tonight, and the three reports:      Brilliant Convention Centre (crowd, 18-21) 0.9 | Rajwada food stalls (garbage, 21-24) 0.84 | Rajendra Nagar (road, 18-21) 0.79 | Sarafa Bazaar (garbage, 21-24) 0.75 | Bengali Square (safety, 21-24) 0.72
the chief's decisions: Marshals at Rajendra Nagar from 18:00 | Volunteers at Brilliant Convention Centre for the crowd from 18:00 | An extra bin and a sweep at Rajwada food stalls from 21:00 | A patrol at BCC Parking Road, with the lights checked from 21:00 (a report)
the parking road's own slots: dark_spot 21-24 0.08 to 0.28 | dark_spot 18-21 0.11 to 0.27 | women_safety+dark_spot 21-24 0.03 to 0.06
```

The list holds 2,352 rows (7 public agents, 56 places, 6 time slots), so "330 to 102" is a climb of 228 places on the chief's list.
