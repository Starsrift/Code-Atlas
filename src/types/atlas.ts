export interface SpectralPalette {
  /** Primary nebula RGB */
  p: [number, number, number]
  /** Secondary aurora RGB */
  s: [number, number, number]
  /** Accent highlight RGB */
  a: [number, number, number]
}

export interface LanguageVersion {
  id: string
  label: string
  year: string
  lts?: boolean
}

export interface LanguageVolume {
  id: string
  label: string
  shortLabel: string
  subtitle: string
}

export interface LanguageMeta {
  id: string
  name: string
  era: string
  active: boolean
  palette: SpectralPalette
  whisper: string
  tagline: string
  versions: LanguageVersion[]
  defaultVersionId: string
  volumes?: LanguageVolume[]
}

export interface VersionSnapshot {
  versionId: string
  label: string
  year: string
  statusBadge?: string
  summary: string
  code: string
  desugarTitle: string
  desugarCode: string
  desugarNote: string
  simOutput: string[]
  compilerNote: string
}

export interface CapsuleMedia {
  /** Built-in interactive HTML micro-demo key */
  demoId?: string
  /** Optional external standalone HTML micro-demo under /public/media/... */
  htmlSrc?: string
  /** Optional real MP3 audio path under /public/media/... */
  audioSrc?: string
  /** Narration script for built-in voice museum guide (and transcript for MP3) */
  audioScript: string
  audioDuration: string
  /** Optional real MP4 video path under /public/media/... */
  videoSrc?: string
  videoCaption?: string
}

export interface CrossLangResonance {
  langId: string
  capsuleId: string
  label: string
  note: string
}

export interface ConceptUnit {
  id: string
  title: string
  tag: string
  explanation: string
  code: string
  output?: string
  takeaway: string
}

export interface PitfallCase {
  title: string
  badCode: string
  goodCode: string
  reason: string
}

export interface ReferenceMatrix {
  title: string
  columns: string[]
  rows: string[][]
}

export interface DeepQA {
  question: string
  answer: string
}

export interface CapsuleDeepDive {
  units: ConceptUnit[]
  pitfalls: PitfallCase[]
  matrix?: ReferenceMatrix
  deepQA: DeepQA[]
}

export interface ThoughtCapsule {
  id: string
  langId: string
  /** Optional volume grouping (e.g. 'vol1' | 'vol2' for Core Java) */
  volumeId?: string
  /** Concise chapter badge (e.g. '卷 I · 第 04 章') */
  chapter?: string
  title: string
  subtitle: string
  introducedIn: string
  updatedAt: string
  category: string
  essence: string
  philosophy: string[]
  /** Ordered list of simulated environment versions available for this capsule */
  versionIds: string[]
  defaultVersionId: string
  snapshots: Record<string, VersionSnapshot>
  media: CapsuleMedia
  resonance?: CrossLangResonance[]
  /** Rich structured deep-dive content (sub-topics, pitfalls, reference matrix, deep Q&A) */
  deep?: CapsuleDeepDive
}
