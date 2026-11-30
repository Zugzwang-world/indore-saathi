// B8's chapter infographics were replaced in B9 by each chapter's own live views (citizen/, ops/, learn/, scene/,
// landing/). Only the report path's live shape remains, which the story page still records as a turn runs.
export interface PathLive { steps: { step: string; ms: number }[]; pinned: boolean; photo?: 'yes' | 'no' | 'unsure'; voice: boolean; pinMs?: number }
