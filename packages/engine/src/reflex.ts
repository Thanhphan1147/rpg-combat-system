import type { Ruleset } from './types/state'

/**
 * Converts a Reflex stat into a reaction delay in whole ticks. The formula is
 * supplied by the content bundle via `rules.reflexDelay`, so it can be retuned
 * without touching the engine.
 */
export function reactionDelay(reflex: number, rules: Ruleset): number {
  return Math.max(0, Math.ceil(rules.reflexDelay(reflex)))
}

/**
 * Absolute tick at which an actor may first react to a skill that started at
 * `startedAt`: the skill's start plus the actor's reflex delay.
 */
export function reactionAt(startedAt: number, reflex: number, rules: Ruleset): number {
  return startedAt + reactionDelay(reflex, rules)
}
