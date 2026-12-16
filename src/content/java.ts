import type { ThoughtCapsule } from '../types/atlas'
import { JAVA_VOL1_CAPSULES } from './javaVol1'
import { JAVA_VOL2_CAPSULES } from './javaVol2'

export const JAVA_CAPSULES: ThoughtCapsule[] = [
  ...JAVA_VOL1_CAPSULES,
  ...JAVA_VOL2_CAPSULES,
]
