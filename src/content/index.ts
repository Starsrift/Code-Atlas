import type { ThoughtCapsule } from '../types/atlas'
import { JAVA_CAPSULES } from './java'
import { PYTHON_CAPSULES } from './python'
import { CPP_CAPSULES } from './cpp'
import { C_CAPSULES } from './c'
import { JAVA_VOL1_DEEP } from './javaVol1Deep'
import { JAVA_VOL2_DEEP } from './javaVol2Deep'
import { OTHER_LANGS_DEEP } from './otherLangsDeep'

const DEEP_INDEX = {
  ...JAVA_VOL1_DEEP,
  ...JAVA_VOL2_DEEP,
  ...OTHER_LANGS_DEEP,
}

/**
 * Central capsule index with structured deep-dive modules auto-merged.
 */
export const ALL_CAPSULES: ThoughtCapsule[] = [
  ...JAVA_CAPSULES,
  ...PYTHON_CAPSULES,
  ...CPP_CAPSULES,
  ...C_CAPSULES,
].map((capsule) => ({
  ...capsule,
  deep: capsule.deep ?? DEEP_INDEX[capsule.id],
}))

export function getCapsulesByLanguage(langId: string): ThoughtCapsule[] {
  return ALL_CAPSULES.filter((c) => c.langId === langId)
}

export function getCapsuleById(id: string): ThoughtCapsule | undefined {
  return ALL_CAPSULES.find((c) => c.id === id)
}
