import { DonkeySlot, Nation, PigStyeSlot } from '../api/types'

export const PIG_OFFSETS: Record<Nation, Record<PigStyeSlot, { x: number, y: number }>> = {
  AFRICANS: {
    SLOT_1: { x: 3, y: -8 },
    SLOT_2: { x: 17, y: 3 },
    SLOT_3: { x: -12, y: 4 },
    SLOT_4: { x: -2, y: 10 },
    SLOT_5: { x: -22, y: 11 },
  },
  JAPANESE: {
    SLOT_1: { x: -16, y: 0 },
    SLOT_2: { x: -37, y: 0 },
    SLOT_3: { x: -32, y: 8 },
    SLOT_4: { x: -16, y: 10 },
    SLOT_5: { x: -22, y: 18 },
  },
  ROMANS: {
    SLOT_1: { x: -15, y: 0 },
    SLOT_2: { x: -4, y: 9 },
    SLOT_3: { x: -22, y: 10 },
    SLOT_4: { x: 2, y: 19 },
    SLOT_5: { x: -15, y: 20 },
  },
  VIKINGS: {
    SLOT_1: { x: 5, y: -5 },
    SLOT_2: { x: 25, y: -12 },
    SLOT_3: { x: -7, y: 7 },
    SLOT_4: { x: -23, y: 11 },
    SLOT_5: { x: -10, y: 14 },
  }
} as const;

export const DONKEY_OFFSETS: Record<Nation, Record<DonkeySlot, { x: number, y: number }>> = {
  AFRICANS: {
    SLOT_1: { x: 13, y: -9 },
    SLOT_2: { x: 26, y: -9 },
    SLOT_3: { x: 39, y: -9 },
  },
  JAPANESE: {
    SLOT_1: { x: 3, y: -17 },
    SLOT_2: { x: 16, y: -17 },
    SLOT_3: { x: 30, y: -17 },
  },
  ROMANS: {
    SLOT_1: { x: 2, y: -21 },
    SLOT_2: { x: 15, y: -21 },
    SLOT_3: { x: 29, y: -21 },
  },
  VIKINGS: {
    SLOT_1: { x: 7, y: -17 },
    SLOT_2: { x: 18, y: -17 },
    SLOT_3: { x: 30, y: -17 },
  },
} as const;