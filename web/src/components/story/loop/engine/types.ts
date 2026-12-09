// What a beat module gives the stage, and what the stage gives a beat (B13 contract, docs/briefs/B13-the-loop.md).
import type { ReactElement } from 'react'
import type { Thread } from '../data'
import type { View } from './kit'

export interface SceneArgs {
  /** ms since the beat began; the picture is a pure function of it. */
  t: number
  view: View
  /** A figure as the screen writes it. In dev a missing key throws; in production its element is not drawn. */
  fig: (key: string) => string
  /** A label from loop.json for this beat. */
  say: (key: string) => string
  /** The report that travels the loop. */
  thread: Thread
  /** A prefix for SVG ids. */
  uid: string
}

export interface Anchor { x: number; y: number; s: number }

export interface SceneModule {
  /** ms: the beat's natural length (12000, 12000, 15000, 15000, 12000, 20000). */
  duration: number
  Scene: (a: SceneArgs) => ReactElement
  /** The five key moments: the storyboard, and the contact sheet's anchors. */
  keys: [number, number, number, number, number]
  /** When the beat's figure has landed: at least 2000 ms before the end. */
  figureAt?: number
  /** Where the thing carried in from the last beat sits on the first frame. */
  handIn?: Anchor
  /** Where the thing carried to the next beat sits on the poster. */
  handOut?: Anchor
}
