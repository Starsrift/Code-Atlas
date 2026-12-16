import type { ThoughtCapsule } from '../types/atlas'
import { JAVA_CAPSULES } from './java'
import { PYTHON_CAPSULES } from './python'
import { CPP_CAPSULES } from './cpp'
import { C_CAPSULES } from './c'

/**
 * Central capsule index.
 * Adding new syntax sugars or languages simply extends this registry.
 */
export const ALL_CAPSULES: ThoughtCapsule[] = [
  ...JAVA_CAPSULES,
  ...PYTHON_CAPSULES,
  ...CPP_CAPSULES,
  ...C_CAPSULES,
]

export function getCapsulesByLanguage(langId: string): ThoughtCapsule[] {
  return ALL_CAPSULES.filter((c) => c.langId === langId)
}

export function getCapsuleById(id: string): ThoughtCapsule | undefined {
  return ALL_CAPSULES.find((c) => c.id === id)
}
