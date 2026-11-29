import type { Ruleset } from '@rpg/engine'

/**
 * Shared tuning for the bundled encounters. Durations are in centiticks
 * (100 = one displayed tick).
 */
/** Reaction delay in ticks. Higher Reflex reacts sooner; retune freely here. */
const reflexDelay = (reflex: number): number => Math.max(800 - 50 * reflex, 100)

export const standardRules: Ruleset = {
  reflexDelay,
  perception: { base: 1200, scale: 50, floor: 100 },
  interruptDuringStartup: { damageMultiplier: 1.5, stagger: 400 },
  speedScaling: { rate: 10, startupFloor: 100 },
  damageMultiplier: 3,
  enemyDamageMultiplier: 1.5,
  hitstunMultiplier: 0.4,
  fastHitstunThreshold: 500,
  fastHitstunFactor: 0.05,
}
