#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Builds web/content/seed/city.json and web/content/seed/last-event.json (every report simulated).

    uv run scripts/seed/build_seeds.py

The text of each report is written by hand below (Hindi, English and Hinglish, as people type or say it, no personal
details). Times are Asia/Kolkata and are written to the files as UTC. The past event's reports are shaped so the memory
has clear counts (23 garbage reports at the food court after 22:00, 6 safety reports on the dark parking road, 10 crowd
reports at Gate 2 between 18:00 and 19:00, and so on; no other garbage, safety or crowd group at one place reaches
3, which is where the memory's rules start counting); the times inside each window are spread with a fixed seed, so a
rebuild gives the same files. The contract's seed shape: contract/README.md, Seeds and reset.
"""
from __future__ import annotations

import json
import random
from datetime import datetime, timedelta
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "web" / "content" / "seed"
SEED_TODAY = "2026-11-26"
IST = timedelta(hours=5, minutes=30)


def utc(day: str, hhmm: str) -> str:
    local = datetime.strptime(f"{day} {hhmm}", "%Y-%m-%d %H:%M")
    return (local - IST).strftime("%Y-%m-%dT%H:%M:00.000Z")


# ---------------------------------------------------------------------------------------------------------------
# The past event at the venue: Indore Startup Night (simulated), 22 Oct 2026, 18:00 to 23:30 IST.
# ---------------------------------------------------------------------------------------------------------------
EVENT_DAY = "2026-10-22"
EVENTS = [
    {"id": "e_past", "name": "Indore Startup Night (simulated)", "place_id": "bcc", "starts_at": utc(EVENT_DAY, "18:00"),
     "ends_at": utc(EVENT_DAY, "23:30"), "status": "past", "simulated": True},
    {"id": "e_next", "name": "TiE Global Summit 2026 Demo Day (simulated data)", "place_id": "bcc", "starts_at": utc("2026-12-14", "10:00"),
     "ends_at": utc("2026-12-14", "19:00"), "status": "next", "simulated": True},
]

# window = (start, end) in IST, times spread with the seed; times = fixed list. kind, place, urgency, texts as (lang, text).
EVENT_BUCKETS = [
    # 23 garbage reports at the food court after 22:00 (the number the plan rests on)
    {"kind": "garbage", "place": "bcc-food-court", "urgency": "normal", "window": ("22:02", "23:28"), "texts": [
        ("hi", "फूड कोर्ट के पास डस्टबिन पूरे भर गए हैं, कचरा बाहर गिर रहा है।"),
        ("hi", "फूड कोर्ट में जगह-जगह प्लेट और कप पड़े हैं, कोई उठा नहीं रहा।"),
        ("hi", "खाने का कचरा फूड कोर्ट के बाहर फैल गया है, बदबू आ रही है।"),
        ("hi", "बीसीसी के फूड कोर्ट में कूड़ेदान ओवरफ्लो हो रहे हैं, सफाई वाले कहीं नहीं दिख रहे।"),
        ("hi", "फूड कोर्ट के गेट के पास कचरे का ढेर लग गया है।"),
        ("hi", "यहाँ फूड कोर्ट में सब जगह दोने और गिलास बिखरे पड़े हैं, कृपया सफाई करवाइए।"),
        ("hi", "फूड कोर्ट के पीछे वाले डस्टबिन से कचरा बह रहा है।"),
        ("hi", "जूठी प्लेटें फूड कोर्ट के रास्ते में पड़ी हैं, चलना मुश्किल है।"),
        ("hi", "फूड कोर्ट की सफाई कब होगी? कचरे पर मक्खियाँ आ गई हैं।"),
        ("hinglish", "food court ke paas dustbin bhar gaye hain, kachra bahar gir raha hai"),
        ("hinglish", "bhai food court me bahut gandagi hai, koi safai wala nahi dikh raha"),
        ("hinglish", "food court ke bins overflow ho rahe hain, please koi bhejo safai ke liye"),
        ("hinglish", "BCC food court me plates aur cups har jagah pade hain"),
        ("hinglish", "food court ke bahar kachre ka dher lag gaya hai, smell aa rahi hai"),
        ("hinglish", "dustbin food court ke paas full hai, log kachra neeche hi fek rahe hain"),
        ("hinglish", "yaha food court me safai ka koi intezaam nahi hai, sab jagah jhoothe plates"),
        ("hinglish", "food court ke peeche ka bin pura bhar gaya, kachra bikhar raha hai"),
        ("hinglish", "event khatam hone se pehle hi food court kachre se bhar gaya, safai karwao"),
        ("en", "The bins near the food court are overflowing, trash is spilling onto the walkway."),
        ("en", "Food court is really dirty now, plates and cups everywhere, no cleaners in sight."),
        ("en", "Garbage piling up outside the BCC food court, it smells bad."),
        ("en", "Please send someone to clean the food court. The dustbins are full."),
        ("en", "Half eaten food and plastic cups all over the floor near the food court."),
    ]},
    # the build-up before 22:00 (not counted in the "after 22:00" number)
    {"kind": "garbage", "place": "bcc-food-court", "urgency": "low", "window": ("20:10", "21:50"), "texts": [
        ("hinglish", "food court ke paas ek dustbin full ho gaya hai, abhi se"),
        ("en", "Bins at the food court are already half full, please empty them before the rush."),
        ("hi", "फूड कोर्ट के पास कचरा जमा होने लगा है, अभी से सफाई करवा लीजिए।"),
        ("hinglish", "food court me table pe jhoothe plates pade hain, koi utha nahi raha"),
        ("hi", "फूड कोर्ट का कूड़ेदान भर रहा है, खाली करवाइए।"),
    ]},
    # 6 safety reports on the dark parking road, 21:30 to 23:00
    {"kind": "safety", "place": "bcc-parking-road", "urgency": "high", "window": ("21:30", "22:55"), "texts": [
        ("hi", "पार्किंग वाली रोड पर बिल्कुल अंधेरा है, कुछ दिखाई नहीं देता, लाइट लगवाइए।"),
        ("hinglish", "parking road pe street light band hai, bahut andhera hai, ladkiyon ko dar lag raha hai"),
        ("en", "The road to the parking is completely dark. It feels unsafe walking to the cars."),
        ("hinglish", "bcc parking ki taraf jaane wali road pe light nahi hai, raat me akele jaana safe nahi lag raha"),
        ("hi", "पार्किंग की सड़क पर अंधेरा है और गाड़ियाँ तेज़ आ रही हैं, कोई हादसा हो सकता है।"),
        ("en", "No streetlights on the parking road, very dark and a few guys are loitering there."),
    ]},
    # 10 crowd reports at Gate 2, 18:00 to 19:00
    {"kind": "crowd", "place": "bcc-gate-2", "urgency": "normal", "window": ("18:00", "18:58"), "texts": [
        ("hi", "गेट नंबर 2 पर बहुत भीड़ है, अंदर जाने में आधा घंटा लग रहा है।"),
        ("hinglish", "gate 2 pe bahut bheed hai, line hilti hi nahi"),
        ("en", "Huge queue at Gate 2, people are pushing to get in."),
        ("hinglish", "gate number 2 par registration ki line bahut lambi hai, ek hi counter chal raha hai"),
        ("hi", "गेट 2 पर भीड़ बेकाबू हो रही है, कृपया और लोग लगाइए।"),
        ("en", "Gate 2 entry is jammed. Only one scanner seems to be working."),
        ("hinglish", "gate 2 ke bahar road tak line aa gayi hai, traffic bhi ruk gaya"),
        ("hi", "गेट 2 के पास धक्का-मुक्की हो रही है, बुज़ुर्ग लोग परेशान हैं।"),
        ("hinglish", "bheed bahut zyada hai gate 2 par, koi guide karne wala nahi hai"),
        ("en", "Crowd at Gate 2 is building up fast, please open another entry."),
    ]},
    # noise clusters: 2 reports each, one under the memory rule's 3, so the plan keeps only the three headline items.
    # "drop" lists the texts (by index) left out of the file after the times and ids are drawn, so every other
    # report keeps its id and its time (the third text of each is kept here for the record).
    {"kind": "crowd", "place": "bcc-food-court", "urgency": "normal", "window": ("22:10", "22:40"), "drop": [2], "texts": [
        ("hinglish", "food court me dinner ke liye itni bheed hai ki khade hone ki jagah nahi"),
        ("en", "Food court is packed, long queues at every stall."),
        ("hi", "फूड कोर्ट में बहुत भीड़ है, हर स्टॉल पर लंबी लाइन है।"),
    ]},
    {"kind": "garbage", "place": "bcc-parking-road", "urgency": "normal", "window": ("22:15", "22:50"), "drop": [2], "texts": [
        ("hinglish", "parking road ke side me kachra pada hai, log gaadi se fek ke ja rahe hain"),
        ("hi", "पार्किंग की रोड के किनारे कचरा पड़ा है, अंधेरे में दिखता भी नहीं।"),
        ("en", "Trash dumped along the parking road, someone should clear it."),
    ]},
    {"kind": "safety", "place": "vijay-nagar-square", "urgency": "high", "times": ["18:30", "23:10"], "texts": [
        ("hinglish", "vijay nagar square pe signal band hai, event ki gaadiyon se accident ka darr hai"),
        ("en", "The signal at Vijay Nagar Square is off and cars are cutting across. Someone needs to manage traffic."),
    ]},
    {"kind": "road", "place": "vijay-nagar-square", "urgency": "normal", "window": ("18:10", "18:40"), "texts": [
        ("hi", "विजय नगर चौराहे पर बहुत जाम है, इवेंट की वजह से रास्ता बंद सा हो गया है।"),
        ("hinglish", "vijay nagar square pe jam lag gaya hai, bcc ki taraf jaane wali road blocked hai"),
        ("en", "Traffic is completely blocked at Vijay Nagar Square heading to the convention centre."),
    ]},
    {"kind": "road", "place": "bcc-parking-road", "urgency": "normal", "times": ["19:05", "21:20"], "texts": [
        ("en", "There is a big pothole on the road to the parking, two bikes almost fell."),
        ("hinglish", "parking wali road me gaddha hai, andhere me dikhta nahi"),
    ]},
    {"kind": "water", "place": "bcc-food-court", "urgency": "normal", "times": ["20:00", "20:45", "21:30"], "texts": [
        ("hinglish", "food court ke paas pani ka cooler khali hai, peene ka paani nahi hai"),
        ("hi", "फूड कोर्ट के वॉशरूम में पानी नहीं आ रहा है।"),
        ("en", "No drinking water at the food court, the water dispenser is empty."),
    ]},
    {"kind": "water", "place": "bcc", "urgency": "normal", "times": ["19:50"], "texts": [
        ("hinglish", "hall ke bahar washroom me nal me paani nahi aa raha"),
    ]},
    {"kind": "event", "place": "bcc", "urgency": "normal", "times": ["18:25", "19:20", "20:40", "21:15"], "texts": [
        ("en", "Registration desk is very slow, the session started late because of the queue."),
        ("hinglish", "main stage ka sound bahut tez hai, kaan me dard ho gaya"),
        ("hi", "दूसरे हॉल में प्रोजेक्टर बंद हो गया है, सेशन रुका हुआ है।"),
        ("hinglish", "wifi bilkul kaam nahi kar raha hall me, demo ruk gaya"),
    ]},
    {"kind": "place", "place": "bcc-gate-2", "urgency": "low", "times": ["18:05", "18:50"], "texts": [
        ("hinglish", "gate 2 ka koi board nahi hai, log samajh nahi pa rahe entry kahan se hai"),
        ("en", "No signboards near Gate 2 to show where the exit and parking are."),
    ]},
    {"kind": "other", "place": "bcc", "urgency": "low", "times": ["20:20", "21:40", "23:05"], "texts": [
        ("en", "Someone left a black bag near the registration desk, please announce it."),
        ("hinglish", "mera phone kahin gir gaya hai, lost and found desk kahan hai?"),
        ("hi", "बाहर ऑटो वाले ज़्यादा किराया माँग रहे हैं, कोई प्रीपेड स्टैंड लगवाइए।"),
    ]},
]


def build_event() -> dict:
    rng = random.Random(2610)
    rows = []
    for b in EVENT_BUCKETS:
        n = len(b["texts"])
        if "times" in b:
            assert len(b["times"]) == n, b["place"]
            hhmm = list(b["times"])
        else:
            lo, hi = (int(x[:2]) * 60 + int(x[3:]) for x in b["window"])
            mins = sorted(rng.sample(range(lo, hi + 1), n))
            hhmm = [f"{m // 60:02d}:{m % 60:02d}" for m in mins]
        for j, (t, (lang, text)) in enumerate(zip(hhmm, b["texts"])):
            rows.append({"at": utc(EVENT_DAY, t), "lang": lang, "text": text, "kind": b["kind"], "place_id": b["place"],
                         "urgency": b["urgency"], "event_id": "e_past", "status": "closed", "simulated": True,
                         "_drop": j in b.get("drop", [])})
    rows.sort(key=lambda r: r["at"])
    for i, r in enumerate(rows, 1):
        r["id"] = f"r_s{1000 + i:04d}"
    rows = [r for r in rows if not r["_drop"]]  # ids keep their gaps on purpose: no other report changes
    reports = [{k: r[k] for k in ("id", "at", "lang", "text", "kind", "place_id", "urgency", "event_id", "status", "simulated")} for r in rows]
    return {"seed_today": SEED_TODAY, "events": EVENTS, "reports": reports}


# ---------------------------------------------------------------------------------------------------------------
# The city background: the last three days across Indore. (day, IST time, lang, text). A cluster is one block with
# one status; reports of a cluster are the same kind at the same place within the kind's window, so they merge.
# ---------------------------------------------------------------------------------------------------------------
# (kind, place, status, urgency, [(day, hhmm, lang, text), ...])
CITY = [
    ("garbage", "rajwada", "assigned", "normal", [
        ("2026-11-24", "08:10", "hi", "राजवाड़ा के पीछे वाली गली में कचरे का ढेर पड़ा है।"),
        ("2026-11-24", "09:25", "hinglish", "rajwada ke peeche kachra ka dher hai, subah se koi uthane nahi aaya"),
        ("2026-11-24", "11:40", "en", "Garbage pile behind Rajwada palace, tourists are walking around it."),
    ]),
    ("crowd", "rajwada", "closed", "low", [
        ("2026-11-23", "19:00", "hinglish", "rajwada pe shaadi ka jaloos nikla hai, bahut bheed hai, rasta band"),
        ("2026-11-23", "19:30", "hi", "राजवाड़ा चौक पर बहुत भीड़ है, गाड़ियाँ फँसी हुई हैं।"),
    ]),
    ("garbage", "sarafa", "open", "normal", [
        ("2026-11-25", "23:20", "hinglish", "sarafa me raat ka bazaar khatam hone ke baad bahut kachra pada hai"),
        ("2026-11-25", "23:45", "hi", "सराफा में दोनों और पत्तलों का ढेर लगा है, कोई सफाई करने नहीं आया।"),
        ("2026-11-26", "00:30", "en", "Sarafa night market has left piles of leaf plates and cups on the street."),
        ("2026-11-26", "05:10", "hinglish", "sarafa me abhi tak safai nahi hui, kachra waise hi pada hai"),
    ]),
    ("crowd", "sarafa", "closed", "low", [
        ("2026-11-24", "22:30", "en", "Very crowded at Sarafa tonight, hard to walk."),
        ("2026-11-24", "22:50", "hinglish", "sarafa me paon rakhne ki jagah nahi hai, bahut bheed"),
    ]),
    ("road", "palasia-square", "assigned", "normal", [
        ("2026-11-23", "17:45", "hi", "पलासिया चौराहे पर सड़क में बड़ा गड्ढा हो गया है, दोपहिया गाड़ियाँ गिर रही हैं।"),
        ("2026-11-24", "10:05", "hinglish", "palasia square pe signal ke paas gaddha hai, kal se bada ho gaya"),
        ("2026-11-25", "09:15", "en", "Pothole at Palasia square is now a safety hazard, please fill it."),
    ]),
    ("safety", "palasia-square", "open", "high", [
        ("2026-11-24", "20:10", "hinglish", "palasia ki taraf wali gali me streetlight kharab hai, andhera"),
    ]),
    ("garbage", "56-dukan", "closed", "normal", [
        ("2026-11-23", "22:30", "hinglish", "56 dukan ke bahar kachra pada hai, subah tak nahi uthega"),
        ("2026-11-23", "23:00", "hi", "छप्पन दुकान की गली में कूड़ेदान भर गए हैं।"),
        ("2026-11-23", "23:30", "en", "Bins at 56 Dukan are overflowing after the evening rush."),
    ]),
    ("road", "vijay-nagar-square", "open", "normal", [
        ("2026-11-25", "08:40", "hinglish", "vijay nagar square pe road ke beech me gaddha hai, bikes slip ho rahi hain"),
        ("2026-11-25", "12:10", "en", "Large pothole near Vijay Nagar Square signal."),
    ]),
    ("safety", "vijay-nagar-square", "open", "high", [
        ("2026-11-24", "21:30", "hi", "विजय नगर चौराहे पर सिग्नल की लाइट बंद है, हादसे का डर है।"),
    ]),
    ("water", "vijay-nagar-square", "assigned", "high", [
        ("2026-11-25", "06:50", "hinglish", "vijay nagar square ke paas pipeline leak ho rahi hai, sadak pe paani bah raha hai"),
    ]),
    ("crowd", "indore-junction", "closed", "normal", [
        ("2026-11-24", "18:00", "hinglish", "indore junction pe platform 1 pe bahut bheed hai"),
        ("2026-11-24", "18:40", "en", "Station entrance is jammed with autos and people."),
    ]),
    ("garbage", "indore-junction", "open", "normal", [
        ("2026-11-25", "07:00", "hi", "इंदौर जंक्शन के बाहर कचरा फैला हुआ है।"),
        ("2026-11-25", "08:20", "en", "Overflowing bins outside Indore Junction station entrance."),
    ]),
    ("safety", "indore-junction", "open", "high", [
        ("2026-11-23", "21:40", "hinglish", "station ke subway me andhera hai, raat me akele jaana safe nahi lagta"),
    ]),
    ("road", "treasure-island", "open", "normal", [
        ("2026-11-25", "18:30", "en", "Traffic stuck outside Treasure Island, no one managing the signal."),
    ]),
    ("garbage", "khajrana-ganesh", "closed", "normal", [
        ("2026-11-23", "07:30", "hi", "खजराना गणेश मंदिर के बाहर फूल और प्रसाद का कचरा पड़ा है।"),
        ("2026-11-23", "08:15", "hinglish", "khajrana mandir ke gate ke paas kachra aur phool pade hain, badbu aa rahi hai"),
        ("2026-11-23", "09:00", "en", "Temple waste piled up outside Khajrana Ganesh temple gate."),
    ]),
    ("crowd", "khajrana-ganesh", "closed", "low", [
        ("2026-11-25", "18:15", "hi", "बुधवार को खजराना गणेश मंदिर पर बहुत भीड़ थी, दर्शन की लाइन सड़क तक आ गई।"),
        ("2026-11-25", "18:45", "hinglish", "khajrana ganesh me bheed ki wajah se road band ho gayi"),
    ]),
    ("place", "lal-bagh", "open", "low", [
        ("2026-11-24", "15:00", "en", "Lal Bagh Palace gardens need more benches and drinking water for visitors."),
    ]),
    ("road", "bhawarkua-square", "open", "normal", [
        ("2026-11-24", "09:00", "hinglish", "bhawarkua chauraha pe road dhans gayi hai, gaddha bada hai"),
        ("2026-11-24", "14:20", "hi", "भँवरकुआँ चौराहे पर सड़क धँस गई है, गाड़ियाँ बचकर निकल रही हैं।"),
    ]),
    ("water", "bhawarkua-square", "assigned", "high", [
        ("2026-11-23", "06:40", "hinglish", "bhawarkua square ke paas nal ki pipeline phat gayi hai, paani bah raha hai"),
        ("2026-11-23", "08:30", "hi", "भँवरकुआँ के पास पाइपलाइन लीक हो रही है, सड़क पर पानी भर गया।"),
    ]),
    ("water", "lig-square", "open", "normal", [
        ("2026-11-25", "10:10", "en", "Drain overflowing at LIG square, dirty water on the road."),
        ("2026-11-25", "11:00", "hinglish", "lig square par naali ubal rahi hai, badbu aa rahi hai"),
    ]),
    ("safety", "rajendra-nagar", "open", "high", [
        ("2026-11-24", "20:45", "hinglish", "rajendra nagar me kai streetlights band hain, pura area andhera hai"),
        ("2026-11-25", "20:20", "en", "Streetlights have been out in Rajendra Nagar for days; it is very dark at night."),
    ]),
    ("road", "mg-road", "assigned", "normal", [
        ("2026-11-23", "11:15", "en", "MG Road is dug up and left open, traffic is crawling."),
        ("2026-11-23", "16:40", "hinglish", "mg road pe khudai ke baad gaddha chhod diya hai, gaadiyan fas rahi hain"),
    ]),
    ("place", "airport", "open", "low", [
        ("2026-11-24", "13:05", "en", "No signboard at the airport exit pointing to the taxi and bus stand."),
    ]),
    ("safety", "super-corridor", "open", "high", [
        ("2026-11-24", "21:50", "hinglish", "super corridor pe raat me street light nahi hai, bahut khatarnak hai"),
        ("2026-11-25", "22:15", "en", "The Super Corridor stretch is pitch dark at night, vehicles are speeding."),
    ]),
    ("road", "super-corridor", "open", "normal", [
        ("2026-11-23", "10:30", "hi", "सुपर कॉरिडोर पर डिवाइडर टूटा पड़ा है।"),
    ]),
    ("garbage", "bengali-square", "open", "normal", [
        ("2026-11-25", "08:05", "hi", "बंगाली चौराहे पर कचरे का ढेर लगा है।"),
        ("2026-11-25", "09:45", "hinglish", "bengali square me kachra gaadi nahi aayi, kachra sadak pe fail gaya"),
    ]),
    ("safety", "meghdoot-garden", "open", "normal", [
        ("2026-11-25", "21:00", "hi", "मेघदूत गार्डन के पास रात में अंधेरा रहता है, लड़के बाइक से स्टंट करते हैं।"),
    ]),
    ("event", "holkar-stadium", "open", "low", [
        ("2026-11-25", "16:00", "en", "Is there a match at Holkar Stadium this weekend? Roads around it will need extra traffic police."),
    ]),
    ("road", "radisson-square", "open", "high", [
        ("2026-11-25", "08:50", "hi", "रेडिसन चौराहे पर रोड बीच में टूटी हुई है, गाड़ियाँ धीमी चल रही हैं।"),
        ("2026-11-25", "13:10", "en", "Broken road surface at Radisson Square, two accidents today."),
    ]),
    ("event", "bcc", "open", "low", [
        ("2026-11-24", "12:00", "en", "Preparations for the TiE summit are blocking one lane near the convention centre."),
        ("2026-11-25", "15:30", "hinglish", "bcc me kal ke event ke liye stage lag raha hai, road pe truck khade hain"),
    ]),
    ("place", "bcc", "open", "low", [
        ("2026-11-25", "11:10", "hinglish", "bcc ke gate pe naam ka board hata diya gaya hai, log raasta pooch rahe hain"),
    ]),
    ("garbage", "c21-mall", "open", "high", [
        ("2026-11-24", "08:30", "hi", "सी21 मॉल के पीछे कचरा जल रहा है, धुआँ फैल रहा है।"),
    ]),
]


def build_city() -> dict:
    rows = []
    for kind, place, status, urgency, items in CITY:
        for day, hhmm, lang, text in items:
            rows.append({"at": utc(day, hhmm), "lang": lang, "text": text, "kind": kind, "place_id": place,
                         "urgency": urgency, "status": status, "simulated": True})
    rows.sort(key=lambda r: r["at"])
    for i, r in enumerate(rows, 1):
        r["id"] = f"r_s{i:04d}"
    reports = [{k: r[k] for k in ("id", "at", "lang", "text", "kind", "place_id", "urgency", "status", "simulated")} for r in rows]
    return {"seed_today": SEED_TODAY, "events": [], "reports": reports}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, data in (("city.json", build_city()), ("last-event.json", build_event())):
        text = "{ \"seed_today\": " + json.dumps(data["seed_today"]) + ",\n  \"events\": [\n" + ",\n".join("    " + json.dumps(e, ensure_ascii=False) for e in data["events"]) + "\n  ],\n  \"reports\": [\n" + ",\n".join("    " + json.dumps(r, ensure_ascii=False) for r in data["reports"]) + "\n  ] }\n"
        json.loads(text)
        (OUT / name).write_text(text)
        print(f"{name}: {len(data['reports'])} reports, {len(data['events'])} events")


if __name__ == "__main__":
    main()
