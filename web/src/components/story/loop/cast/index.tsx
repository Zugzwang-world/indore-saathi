// The one cast (B14, docs/briefs/B14-loop-round-2.md "The contracts", loop/cast/): people (cast/people/, CAST-P), things
// (cast/things/) and the system's pieces (cast/system/), CAST-T. Each piece is drawn about its own origin (the feet of a
// person or a standing thing, the centre of the rest), takes { x, y, s }, a Pose or a progress and its own few props, and
// never reads the clock: a scene gives it poses. One world scale: at s 1 an adult is PERSON_H (220) units tall; SHOT
// gives the three shot sizes. Joint names and every piece's states: docs/loop2/lanes/CAST-T.md.
import type { ReactElement } from 'react'
import { C, tf } from '../engine/kit'
import { clamp01 } from './things/base'

export { LOOK, M, PERSON_H, SHOT, box, circ, reach, tint, type At, type Pose } from './things/base'
export {
  AUTO_SEAT, Auto, Banner, Bin, CARD_W, Car, CardWords, Cone, CrewCart, LAMP_LIGHTS, Phone, REPORT_AGENT, ReportCard, Spark,
  Stall, StreetLamp, cardGeom, cardSpanAt, lampLevel, layoutWords, measure, type CardGeom,
} from './things'
export {
  AGENT_COLOR, AGENT_ICON, AGENT_NAME, Agent, BEAD_R, BUCKET_MOUTH, BUCKET_SHAPE, Bucket, CHIEF_COLOR, CHIEF_ICON, CalendarPage,
  Chief, Icon, Lantern, NightTile, Pin, Pool, RowStrip, StopIcon, TenEvenings, Token, VESSEL_GEOM, bucketMouth, bucketSlot,
  type NightKind, type PlaceGlyph, type VesselGeom,
} from './system'
export * from './system/acting'
export {
  CITIZEN_DRESS, Citizen, Electrician, Figure, Ladder, POSE, Patrol, PhoneInHand, SanitationCrew, TrafficPolice, Vendor,
  Volunteer, walk, type CitizenWho, type Dress, type PersonProps,
} from './people'
// CAST-P's additions (the lead's list 2, 00:08): where a hand and a phone are, the light, the acting and the crews' actions.
// The people's own colour helpers come as PEOPLE_LOOK (LOOK above is CAST-T's).
export {
  BinBag, Broom, CITIZEN_HEIGHT, EMPTY_BIN, FIGURE_K, HeldCone, LOOK as PEOPLE_LOOK, RELIGHT, relightPlan, keyAngle, type RelightPlan, WalkingCrowd, type WalkingCrowdProps, walkersAt, type WalkerAt, CarriedLadder,
  alive, carryLadder, glanceBack, nodAndPoint, pointAt, recoilFromBin, shrugAt, turnLag, turnToLight, autoPassenger, beckon, blinkAt,
  climb, emptyBin, foodcourtMan, guideAtGate, handAt, idle, inPool, openGate, phoneSpot, relight, roadWoman, roadWomanAtEase,
  setCone, standReady, tipBin, toneOf, walkBeside, Crowd, crowdDress, crowdPhones, VendorAtStall, Ladle, vendorWork,
  type BagState, type ConeState, type CrowdProps, type Light,
} from './people'

/**
 * Round 1's place lamp, kept only for round 1's closing page (loop/future-art.tsx, LOOP's) until LOOP redraws it: a place
 * on the city's map as a dim dot, or lit amber with its halo. About its centre.
 */
export function PlaceLamp({ x, y, s = 1, on = 0 }: { x: number; y: number; s?: number; on?: number }): ReactElement {
  const l = clamp01(on)
  return (
    <g transform={tf(x, y, s)}>
      {l < 1 && <circle r={5.5} fill={C.map.lit} opacity={1 - l} />}
      {l > 0 && (
        <g opacity={l}>
          <circle r={28} fill={C.accent} opacity={0.22} />
          <circle r={7} fill={C.accent} />
          <circle r={2.6} cx={-1.5} cy={-1.5} fill={C.fg} />
        </g>
      )}
    </g>
  )
}
