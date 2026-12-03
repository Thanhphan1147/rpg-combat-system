import { Stat } from '@rpg/engine'
import type { StatBlock } from '@rpg/engine'
import { HP_PER_POINT, STAT_ORDER } from './stats'

export type EquipmentSlot = 'weapon' | 'armor' | 'helmet' | 'boots'
export type EquipmentRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

export const EQUIPMENT_SLOTS: EquipmentSlot[] = ['weapon', 'armor', 'helmet', 'boots']
export const EQUIPMENT_RARITIES: EquipmentRarity[] = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
]

export interface Equipment {
  id: string
  slot: EquipmentSlot
  name: string
  rarity: EquipmentRarity
  tier: number
  specializationId: string
  flavor: string
  buffs: Partial<StatBlock>
}

/** Ten gear bands. Tier controls budget scaling, names, and flavor. */
export interface EquipmentTier {
  tier: number
  name: string
  multiplier: number
  prefixes: string[]
  flavor: string[]
}

export const EQUIPMENT_TIERS: EquipmentTier[] = [
  { tier: 1, name: 'Rusted', multiplier: 1, prefixes: ['Rusted', 'Scavenged', 'Cracked'], flavor: ['Worn by hands that no longer remember why.'] },
  { tier: 2, name: 'Bonebound', multiplier: 1.1, prefixes: ['Bone', 'Chitin', 'Scrimshaw'], flavor: ['Bone and sinew hold it together.'] },
  { tier: 3, name: 'Wild', multiplier: 1.22, prefixes: ['Scaled', 'Horned', 'Feral'], flavor: ['It still smells of wild places.'] },
  { tier: 4, name: 'Iron', multiplier: 1.38, prefixes: ['Iron', 'Tempered', 'Bandit'], flavor: ['Honest iron, dinted and dependable.'] },
  { tier: 5, name: 'Silvered', multiplier: 1.58, prefixes: ['Silver', 'Runed', 'Warden'], flavor: ['Silver thread runs through the make.'] },
  { tier: 6, name: 'Saurian', multiplier: 1.82, prefixes: ['Saurian', 'Raptor', 'Fossil'], flavor: ['Raptor-scales are riveted over the core.'] },
  { tier: 7, name: 'Draconic', multiplier: 2.1, prefixes: ['Draconic', 'Wyrm', 'Ember'], flavor: ['Heat shimmers above the draconic plates.'] },
  { tier: 8, name: 'Spectral', multiplier: 2.42, prefixes: ['Spectral', 'Wraith', 'Soulbound'], flavor: ['It whispers when no one speaks.'] },
  { tier: 9, name: 'Clockwork', multiplier: 2.78, prefixes: ['Clockwork', 'Piston', 'Arc'], flavor: ['Small gears tick beneath the casing.'] },
  { tier: 10, name: 'Mythic', multiplier: 3.2, prefixes: ['Mythic', 'Godforged', 'Eternal'], flavor: ['A godly aura radiates from it.'] },
]

export function equipmentTierForLevel(level: number): number {
  return Math.min(10, Math.max(1, Math.ceil(Math.max(1, level) / 2)))
}

export const EQUIPMENT_BASE_BUDGET = 4
export const EQUIPMENT_BUDGET_PER_LEVEL = 1.5

interface RarityProfile {
  min: number
  max: number
  weight: number
}

const RARITY_PROFILES: Record<EquipmentRarity, RarityProfile> = {
  common: { min: 0.65, max: 0.85, weight: 50 },
  uncommon: { min: 0.85, max: 1.05, weight: 25 },
  rare: { min: 1.05, max: 1.25, weight: 15 },
  epic: { min: 1.25, max: 1.45, weight: 8 },
  legendary: { min: 1.5, max: 1.7, weight: 2 },
}

/** A gear archetype: which one or two stats it specializes in. */
export interface EquipmentSpecialization {
  id: string
  name: string
  core: Partial<Record<Stat, number>>
  /** Share of the item's budget spent on `core`; the rest goes to off-stats. */
  coreWeight: number
}

export const EQUIPMENT_SPECIALIZATIONS: Record<
  EquipmentSlot,
  EquipmentSpecialization[]
> = {
  weapon: [
    { id: 'brutal', name: 'Brutal', core: { attack: 1 }, coreWeight: 0.8 },
    { id: 'duelist', name: 'Duelist', core: { speed: 0.55, attack: 0.45 }, coreWeight: 0.85 },
    { id: 'skirmisher', name: 'Skirmisher', core: { speed: 0.6, reflex: 0.4 }, coreWeight: 0.75 },
    { id: 'polearm', name: 'Polearm', core: { attack: 0.7, defense: 0.3 }, coreWeight: 0.75 },
  ],
  armor: [
    { id: 'bulwark', name: 'Bulwark', core: { maxHp: 0.6, defense: 0.4 }, coreWeight: 0.8 },
    { id: 'nimble', name: 'Nimble', core: { maxHp: 0.5, speed: 0.5 }, coreWeight: 0.75 },
    { id: 'warded', name: 'Warded', core: { maxHp: 0.4, defense: 0.2, perception: 0.2, reflex: 0.2 }, coreWeight: 0.8 },
    { id: 'spiked', name: 'Spiked', core: { maxHp: 0.5, attack: 0.3, defense: 0.2 }, coreWeight: 0.75 },
  ],
  helmet: [
    { id: 'seer', name: 'Seer', core: { perception: 0.6, reflex: 0.4 }, coreWeight: 0.8 },
    { id: 'warhelm', name: 'Warhelm', core: { maxHp: 0.6, defense: 0.4 }, coreWeight: 0.75 },
    { id: 'hunter', name: 'Hunter', core: { perception: 0.5, speed: 0.5 }, coreWeight: 0.8 },
    { id: 'runehood', name: 'Runehood', core: { reflex: 1 }, coreWeight: 0.78 },
  ],
  boots: [
    { id: 'sprinter', name: 'Sprinter', core: { speed: 1 }, coreWeight: 0.8 },
    { id: 'dancer', name: 'Dancer', core: { speed: 0.5, reflex: 0.5 }, coreWeight: 0.8 },
    { id: 'stalker', name: 'Stalker', core: { speed: 0.4, perception: 0.6 }, coreWeight: 0.75 },
    { id: 'ironclad', name: 'Ironclad', core: { speed: 0.5, defense: 0.5 }, coreWeight: 0.75 },
  ],
}

interface SlotOffProfile {
  off: Partial<Record<Stat, number>>
}

const SLOT_OFF_PROFILES: Record<EquipmentSlot, SlotOffProfile> = {
  weapon: { off: { speed: 0.5, reflex: 0.5 } },
  armor: { off: { perception: 0.5, reflex: 0.5 } },
  helmet: { off: { maxHp: 0.7, defense: 0.3 } },
  boots: { off: { reflex: 0.6, defense: 0.4 } },
}

const NOUNS: Record<EquipmentSlot, string[]> = {
  weapon: ['Blade', 'Cleaver', 'Spear', 'Fang', 'Club', 'Axe', 'Saber'],
  armor: ['Vest', 'Mail', 'Cuirass', 'Hide', 'Plate', 'Carapace'],
  helmet: ['Cap', 'Helm', 'Casque', 'Hood', 'Crown', 'Visor'],
  boots: ['Boots', 'Greaves', 'Treads', 'Striders', 'Talons'],
}

const BASE_FLAVOR: Record<EquipmentSlot, string[]> = {
  weapon: [
    'The edge is pitted and dark with old blood.',
    'Its grip is wrapped in cracked, sweat-stained leather.',
    'A crude length of iron, heavy enough to split a skull.',
    'The blade rings faintly when the wind catches it.',
    'Notches along the edge mark every fight it has survived.',
    'The point is jagged, broken, and still eager.',
  ],
  armor: [
    'Stitched hide plates, stiff with salt and old sweat.',
    'Bone rings are lashed over a backing of boiled leather.',
    'The scales overlap like a second, dead skin.',
    'A patchwork of iron and hide that has seen better wars.',
    'The straps are frayed, but the chest is still solid.',
    'Dents in the plating remember blows that never healed.',
  ],
  helmet: [
    'A hollowed skull lined with greasy rags.',
    'The visor is a narrow slit of black iron.',
    'Horn stubs jut from a cap of hardened hide.',
    'The inside is dark and smells of old smoke.',
    'A crown of bent nails and scavenged plate.',
    'The leather is cracked, but the rivets hold.',
  ],
  boots: [
    'The soles are worn thin by long, quiet marches.',
    "Scales overlap down the shin like a lizard's leg.",
    'The laces are replaced with strips of gut.',
    'Mud never quite dries out of the seams.',
    'Soft soles, made for moving without a sound.',
    'Iron caps protect toes that have been broken before.',
  ],
}

const RARITY_FLAVOR: Partial<Record<EquipmentRarity, string[]>> = {
  rare: [
    'A faint, unnatural warmth lingers in it.',
    'Old runes glimmer along its edges when the light turns.',
    'The air hums softly around it.',
  ],
  epic: [
    'A low, steady pulse beats beneath its surface.',
    'It seems to drink the light.',
    'The air bends strangely around it.',
  ],
  legendary: [
    'A godly aura radiates from it.',
    'It seems to breathe, slow and patient.',
    'A weight of forgotten ages settles over it.',
    'Power older than the stones coils inside it.',
  ],
}

let nextEquipmentId = 1

export function equipmentBudget(level: number): number {
  return EQUIPMENT_BASE_BUDGET + EQUIPMENT_BUDGET_PER_LEVEL * Math.max(0, level - 1)
}

/** Chance weights for 1, 2, 3, and 4 worn pieces. */
const EQUIPMENT_PIECE_WEIGHTS = [60, 25, 10, 5]

export function rollEquipmentCount(random: () => number = Math.random): number {
  const roll = random() * 100
  let cumulative = 0
  for (let index = 0; index < EQUIPMENT_PIECE_WEIGHTS.length; index += 1) {
    cumulative += EQUIPMENT_PIECE_WEIGHTS[index]!
    if (roll < cumulative) {
      return index + 1
    }
  }
  return EQUIPMENT_PIECE_WEIGHTS.length
}

export function rollEquipmentRarity(random: () => number = Math.random): EquipmentRarity {
  let roll = random() * 100
  for (const rarity of EQUIPMENT_RARITIES) {
    roll -= RARITY_PROFILES[rarity].weight
    if (roll < 0) {
      return rarity
    }
  }
  return 'legendary'
}

function rollRarityMultiplier(rarity: EquipmentRarity, random: () => number): number {
  const profile = RARITY_PROFILES[rarity]
  return profile.min + random() * (profile.max - profile.min)
}

function pick<T>(values: readonly T[], random: () => number): T {
  return values[Math.floor(random() * values.length)] ?? values[0]!
}

function normalize(weights: Partial<Record<Stat, number>>): Map<Stat, number> {
  const map = new Map<Stat, number>()
  let total = 0
  for (const stat of STAT_ORDER) {
    total += weights[stat] ?? 0
  }
  if (total <= 0) {
    return map
  }
  for (const stat of STAT_ORDER) {
    const weight = weights[stat] ?? 0
    if (weight > 0) {
      map.set(stat, weight / total)
    }
  }
  return map
}

function splitShares(
  core: Partial<Record<Stat, number>>,
  off: Partial<Record<Stat, number>>,
  coreWeight: number,
): Map<Stat, number> {
  const shares = new Map<Stat, number>()
  for (const [stat, weight] of normalize(core)) {
    shares.set(stat, (shares.get(stat) ?? 0) + weight * coreWeight)
  }
  for (const [stat, weight] of normalize(off)) {
    shares.set(stat, (shares.get(stat) ?? 0) + weight * (1 - coreWeight))
  }
  return shares
}

function rollBuffs(
  spec: EquipmentSpecialization,
  slot: EquipmentSlot,
  budget: number,
  coreWeight: number,
  random: () => number,
): Partial<StatBlock> {
  const shares = splitShares(spec.core, SLOT_OFF_PROFILES[slot].off, coreWeight)
  const jittered = new Map<Stat, number>()
  let total = 0

  for (const [stat, share] of shares) {
    const jitter = share * (0.75 + random() * 0.5)
    jittered.set(stat, jitter)
    total += jitter
  }

  if (total <= 0) {
    return {}
  }

  const buffs: Partial<StatBlock> = {}
  for (const [stat, jitter] of jittered) {
    const points = (budget * jitter) / total
    const value = stat === Stat.MaxHp ? Math.round(points * HP_PER_POINT) : Math.round(points)
    const isCore = (spec.core[stat] ?? 0) > 0
    if (!isCore && value <= 0) {
      continue
    }
    const minimum = isCore ? (stat === Stat.MaxHp ? HP_PER_POINT : 1) : 0
    buffs[stat] = Math.max(minimum, value)
  }
  return buffs
}

function flavorFor(slot: EquipmentSlot, name: string): string {
  const options = BASE_FLAVOR[slot]
  let hash = 0
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) >>> 0
  }
  return options[hash % options.length]!
}

function rarityFlavorFor(rarity: EquipmentRarity, name: string): string {
  const options = RARITY_FLAVOR[rarity]
  if (options === undefined || options.length === 0) {
    return ''
  }
  const key = `${rarity}:${name}`
  let hash = 0
  for (let index = 0; index < key.length; index += 1) {
    hash = (hash * 31 + key.charCodeAt(index)) >>> 0
  }
  return options[hash % options.length]!
}

/**
 * Rolls one piece of gear. The specialization controls which one or two stats
 * it focuses on; `coreWeight` can override the specialization's focus for
 * experiments. `tier` controls its budget band, name prefix, and flavor.
 */
export function createEquipment(
  slot: EquipmentSlot,
  level: number,
  random: () => number = Math.random,
  coreWeight?: number,
  rarity?: EquipmentRarity,
  tier: number = equipmentTierForLevel(level),
): Equipment {
  const resolvedRarity = rarity ?? rollEquipmentRarity(random)
  const resolvedTier = Math.min(10, Math.max(1, tier))
  const tierProfile = EQUIPMENT_TIERS[resolvedTier - 1]!
  const spec = pick(EQUIPMENT_SPECIALIZATIONS[slot], random)
  const resolvedCoreWeight = coreWeight ?? spec.coreWeight
  const budget =
    equipmentBudget(level) *
    tierProfile.multiplier *
    rollRarityMultiplier(resolvedRarity, random)
  const buffs = rollBuffs(spec, slot, budget, resolvedCoreWeight, random)
  const name = `${pick(tierProfile.prefixes, random)} ${pick(NOUNS[slot], random)}`
  const baseFlavor = flavorFor(slot, name)
  const tierFlavor = tierProfile.flavor.length > 0 ? pick(tierProfile.flavor, random) : ''
  const extraFlavor = rarityFlavorFor(resolvedRarity, name)
  const flavor = [baseFlavor, tierFlavor, extraFlavor].filter((line) => line.length > 0).join(' ')
  const id = `gear-${nextEquipmentId}`
  nextEquipmentId += 1
  return {
    id,
    slot,
    name,
    rarity: resolvedRarity,
    tier: resolvedTier,
    specializationId: spec.id,
    flavor,
    buffs,
  }
}

/** Rolls between one and four pieces covering distinct slots. */
export function rollEquipment(
  level: number,
  random: () => number = Math.random,
  count: number = rollEquipmentCount(random),
  coreWeight?: number,
  rarity?: EquipmentRarity,
  tier: number = equipmentTierForLevel(level),
): Equipment[] {
  const slots = [...EQUIPMENT_SLOTS]
  for (let index = slots.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    const current = slots[index]!
    slots[index] = slots[swap]!
    slots[swap] = current
  }

  const chosen = slots.slice(0, Math.max(0, Math.min(count, slots.length)))
  return chosen.map((slot) => createEquipment(slot, level, random, coreWeight, rarity, tier))
}
