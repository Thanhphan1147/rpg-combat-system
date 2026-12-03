import type {
  CharacterTemplate,
  CombatantConfig,
  ContentBundle,
  Ruleset,
  SkillId,
  StatBlock,
} from '@rpg/engine'
import { characters, rollMonster, wanderer } from './characters'
import { DEFAULT_PLAYER_CLASS, findPlayerClass, PLAYER_CLASSES } from './classes'
import { rollEquipment, rollEquipmentCount } from './equipment'
import type { Equipment } from './equipment'
import { fillTemplate, NARRATION } from './narration'
import { standardRules } from './rules'
import { skills } from './skills'
import { addBuffs, STAT_ORDER, statTotal, sumBuffs } from './stats'

export interface EncounterNarration {
  opening: string
  gear: string
  difficultFight: string
  playerInitiative: string
  enemyInitiative: string
  tooFastPlayer: string
  tooFastEnemy: string
}

/** An enemy this much stronger than the player triggers a warning. */
export const DIFFICULT_FIGHT_RATIO = 1.3

/** Encounters needed before the boss can appear. */
export const BOSS_MIN_ENCOUNTERS = 50
/** Extra boss chance per encounter after the minimum, capped at 100%. */
export const BOSS_CHANCE_RAMP = 0.02

export function bossChance(encounters: number): number {
  if (encounters <= BOSS_MIN_ENCOUNTERS) {
    return 0
  }
  return Math.min(1, (encounters - BOSS_MIN_ENCOUNTERS) * BOSS_CHANCE_RAMP)
}

/**
 * Everything the app needs to start one fight: the content bundle, the tuning
 * rules, the combatant loadouts, the enemy's gear, and the framing text.
 */
export interface Encounter {
  id: string
  level: number
  title: string
  boss: boolean
  narration: EncounterNarration
  content: ContentBundle
  rules: Ruleset
  combatants: CombatantConfig[]
  loot: Equipment[]
}

/** An enemy variant: tier, name, loadout, stat bias, level gate, and essence. */
export interface EnemyArchetype {
  id: string
  name: string
  characterId: string
  tier: number
  skillIds: SkillId[]
  bias: Partial<StatBlock>
  power: number
  minLevel: number
  maxLevel?: number
  boss?: boolean
  opening: string
  xp: number
  essenceName: string
  essenceBuffs: Partial<StatBlock>
}

/** Every skill a class can start with; essences filter against this list. */
export const BASE_PLAYER_SKILLS: SkillId[] = [
  ...new Set(PLAYER_CLASSES.flatMap((playerClass) => playerClass.skillIds)),
]

/** The character template and loadout used for the player side of a fight. */
export interface PlayerBuild {
  character: CharacterTemplate
  skillIds: SkillId[]
}

export const defaultPlayerBuild: PlayerBuild = {
  character: wanderer,
  skillIds: findPlayerClass(DEFAULT_PLAYER_CLASS).skillIds,
}

export const enemyArchetypes: EnemyArchetype[] = [
  {
    id: 'clubber',
    name: 'Goblin Clubber',
    characterId: 'goblin',
    tier: 1,
    skillIds: ['basic', 'club'],
    bias: {},
    power: 1,
    minLevel: 1,
    maxLevel: 3,
    opening: 'You face a goblin clubber in battle.',
    xp: 100,
    essenceName: 'Clubber Essence',
    essenceBuffs: { maxHp: 36, attack: 2, defense: 2 },
  },
  {
    id: 'archer',
    name: 'Goblin Archer',
    characterId: 'goblin_archer',
    tier: 1,
    skillIds: ['basic', 'snapShot'],
    bias: { speed: 1.3, reflex: 1.3, perception: 1.2, maxHp: 0.85, attack: 0.75, defense: 0.75 },
    power: 1,
    minLevel: 1,
    maxLevel: 3,
    opening: 'You face a goblin archer in battle.',
    xp: 90,
    essenceName: 'Archer Essence',
    essenceBuffs: { speed: 4, reflex: 4, perception: 2, attack: 1 },
  },
  {
    id: 'berserker',
    name: 'Goblin Berserker',
    characterId: 'goblin_berserker',
    tier: 1,
    skillIds: ['basic', 'slam'],
    bias: { maxHp: 1.3, attack: 1.3, defense: 1.1, speed: 0.95, reflex: 1.15, perception: 0.9 },
    power: 1,
    minLevel: 1,
    maxLevel: 3,
    opening: 'You face a goblin berserker in battle.',
    xp: 120,
    essenceName: 'Berserker Essence',
    essenceBuffs: { maxHp: 48, attack: 4, defense: 1 },
  },
  {
    id: 'skeleton',
    name: 'Skeleton Warrior',
    characterId: 'skeleton',
    tier: 2,
    skillIds: ['basic', 'shieldBash'],
    bias: { maxHp: 1.1, defense: 1.4, attack: 0.95, speed: 0.9, reflex: 0.95, perception: 1.0 },
    power: 1.1,
    minLevel: 2,
    maxLevel: 4,
    opening: 'A skeleton warrior rattles into your path.',
    xp: 150,
    essenceName: 'Skeleton Essence',
    essenceBuffs: { maxHp: 36, defense: 3, perception: 1 },
  },
  {
    id: 'skeletonArcher',
    name: 'Skeleton Archer',
    characterId: 'skeleton_archer',
    tier: 2,
    skillIds: ['basic', 'quickShot', 'aimedShot'],
    bias: { speed: 1.2, reflex: 1.2, perception: 1.25, maxHp: 0.9, attack: 0.9, defense: 0.85 },
    power: 1.1,
    minLevel: 2,
    maxLevel: 4,
    opening: 'A skeleton archer nocks a black arrow.',
    xp: 160,
    essenceName: 'Bone Archer Essence',
    essenceBuffs: { speed: 5, reflex: 4, perception: 3, attack: 2 },
  },
  {
    id: 'skeletonCaptain',
    name: 'Skeleton Captain',
    characterId: 'skeleton_captain',
    tier: 3,
    skillIds: ['basic', 'graveCleave', 'shieldBash', 'boneJab'],
    bias: { maxHp: 1.25, defense: 1.35, attack: 1.1, speed: 0.95, reflex: 1.0, perception: 1.05 },
    power: 1.2,
    minLevel: 5,
    maxLevel: 8,
    opening: 'A skeleton captain levels a blackened blade at you.',
    xp: 260,
    essenceName: 'Captain Essence',
    essenceBuffs: { maxHp: 60, attack: 4, defense: 4 },
  },
  {
    id: 'lizardman',
    name: 'Lizardman Skirmisher',
    characterId: 'lizardman',
    tier: 3,
    skillIds: ['basic', 'tailSweep', 'venomBite'],
    bias: { speed: 1.15, reflex: 1.15, attack: 1.05, maxHp: 0.95, defense: 0.9, perception: 1.05 },
    power: 1.2,
    minLevel: 3,
    maxLevel: 6,
    opening: 'A lizardman skirmisher slips from the reeds.',
    xp: 210,
    essenceName: 'Lizardman Essence',
    essenceBuffs: { speed: 4, reflex: 4, perception: 2, attack: 2 },
  },
  {
    id: 'lizardmanShaman',
    name: 'Lizardman Shaman',
    characterId: 'lizardman_shaman',
    tier: 3,
    skillIds: ['basic', 'venomBite', 'tailSweep'],
    bias: { perception: 1.35, reflex: 1.2, attack: 1.1, maxHp: 0.95, defense: 0.9, speed: 1.0 },
    power: 1.25,
    minLevel: 4,
    maxLevel: 7,
    opening: 'A lizardman shaman daubs poison on a bone knife.',
    xp: 260,
    essenceName: 'Shaman Essence',
    essenceBuffs: { maxHp: 42, perception: 5, reflex: 4, attack: 3 },
  },
  {
    id: 'beastman',
    name: 'Beastman Brute',
    characterId: 'beastman',
    tier: 4,
    skillIds: ['basic', 'pounce', 'maul'],
    bias: { maxHp: 1.3, attack: 1.4, defense: 1.1, speed: 0.95, reflex: 0.95, perception: 0.9 },
    power: 1.3,
    minLevel: 5,
    maxLevel: 9,
    opening: 'A beastman brute blocks the way, snarling.',
    xp: 300,
    essenceName: 'Beastman Essence',
    essenceBuffs: { maxHp: 48, attack: 4, defense: 2 },
  },
  {
    id: 'beastmanStalker',
    name: 'Beastman Stalker',
    characterId: 'beastman_stalker',
    tier: 4,
    skillIds: ['basic', 'pounce', 'headbutt'],
    bias: { speed: 1.3, reflex: 1.2, attack: 1.2, maxHp: 1.0, defense: 1.0, perception: 0.95 },
    power: 1.3,
    minLevel: 5,
    maxLevel: 9,
    opening: 'A beastman stalker pads silently behind you.',
    xp: 320,
    essenceName: 'Stalker Essence',
    essenceBuffs: { speed: 5, reflex: 5, attack: 4, maxHp: 36 },
  },
  {
    id: 'raptor',
    name: 'Raptor',
    characterId: 'raptor',
    tier: 5,
    skillIds: ['basic', 'sickleClaw', 'raptorPounce'],
    bias: { speed: 1.4, reflex: 1.3, attack: 1.25, maxHp: 0.9, defense: 0.85, perception: 1.1 },
    power: 1.4,
    minLevel: 6,
    maxLevel: 10,
    opening: 'A raptor stalks out of the ferns, claws flexing.',
    xp: 420,
    essenceName: 'Raptor Essence',
    essenceBuffs: { speed: 6, reflex: 5, attack: 5, maxHp: 36 },
  },
  {
    id: 'raptorAlpha',
    name: 'Raptor Alpha',
    characterId: 'raptor_alpha',
    tier: 5,
    skillIds: ['basic', 'raptorPounce', 'boneCrunch', 'sickleClaw'],
    bias: { speed: 1.3, reflex: 1.3, attack: 1.35, maxHp: 1.15, defense: 1.0, perception: 1.05 },
    power: 1.5,
    minLevel: 7,
    maxLevel: 11,
    opening: 'The raptor alpha shrieks, and the pack goes quiet.',
    xp: 520,
    essenceName: 'Alpha Essence',
    essenceBuffs: { maxHp: 54, attack: 6, defense: 3, speed: 4 },
  },
  {
    id: 'wyrmling',
    name: 'Wyrmling',
    characterId: 'wyrmling',
    tier: 6,
    skillIds: ['basic', 'emberBreath', 'tailLash'],
    bias: { speed: 1.2, reflex: 1.2, attack: 1.25, maxHp: 1.05, defense: 0.95, perception: 1.1 },
    power: 1.5,
    minLevel: 9,
    maxLevel: 13,
    opening: 'A wyrmling drops from the cliff, wings snapping open.',
    xp: 580,
    essenceName: 'Wyrmling Essence',
    essenceBuffs: { speed: 5, reflex: 5, attack: 5, maxHp: 42 },
  },
  {
    id: 'drake',
    name: 'Drake',
    characterId: 'drake',
    tier: 6,
    skillIds: ['basic', 'tailLash', 'emberBreath', 'crushingBite'],
    bias: { maxHp: 1.25, attack: 1.3, defense: 1.15, speed: 1.0, reflex: 1.0, perception: 1.0 },
    power: 1.55,
    minLevel: 8,
    maxLevel: 12,
    opening: 'A drake lowers its horned head and exhales smoke.',
    xp: 640,
    essenceName: 'Drake Essence',
    essenceBuffs: { maxHp: 60, attack: 6, defense: 4 },
  },
  {
    id: 'wraith',
    name: 'Wraith',
    characterId: 'wraith',
    tier: 7,
    skillIds: ['basic', 'chillTouch', 'wailingStrike'],
    bias: { speed: 1.3, reflex: 1.3, perception: 1.3, attack: 1.15, maxHp: 0.9, defense: 0.85 },
    power: 1.6,
    minLevel: 10,
    maxLevel: 14,
    opening: 'A wraith bleeds out of the dark, barely there.',
    xp: 720,
    essenceName: 'Wraith Essence',
    essenceBuffs: { speed: 6, reflex: 6, perception: 5, attack: 4 },
  },
  {
    id: 'banshee',
    name: 'Banshee',
    characterId: 'banshee',
    tier: 7,
    skillIds: ['basic', 'wailingStrike', 'graveGrasp', 'chillTouch'],
    bias: { speed: 1.2, reflex: 1.25, perception: 1.4, attack: 1.2, maxHp: 0.95, defense: 0.9 },
    power: 1.65,
    minLevel: 11,
    maxLevel: 15,
    opening: 'A banshee rises, and the air turns to needles.',
    xp: 800,
    essenceName: 'Banshee Essence',
    essenceBuffs: { perception: 6, reflex: 5, attack: 5, maxHp: 42 },
  },
  {
    id: 'automaton',
    name: 'Automaton',
    characterId: 'automaton',
    tier: 8,
    skillIds: ['basic', 'pistonPunch', 'sawArm'],
    bias: { maxHp: 1.3, defense: 1.35, attack: 1.2, speed: 0.85, reflex: 0.9, perception: 0.9 },
    power: 1.7,
    minLevel: 12,
    maxLevel: 16,
    opening: 'An automaton clanks forward, gears shrieking.',
    xp: 900,
    essenceName: 'Automaton Essence',
    essenceBuffs: { maxHp: 66, defense: 6, attack: 5 },
  },
  {
    id: 'clockworkSentinel',
    name: 'Clockwork Sentinel',
    characterId: 'clockwork_sentinel',
    tier: 8,
    skillIds: ['basic', 'pistonPunch', 'sawArm', 'siegeFist'],
    bias: { maxHp: 1.35, defense: 1.4, attack: 1.3, speed: 0.85, reflex: 0.95, perception: 0.9 },
    power: 1.8,
    minLevel: 13,
    maxLevel: 17,
    opening: 'A clockwork sentinel unfolds, piston arms locking.',
    xp: 1000,
    essenceName: 'Sentinel Essence',
    essenceBuffs: { maxHp: 72, defense: 7, attack: 6 },
  },
  {
    id: 'dragonKnight',
    name: 'Dragon Knight',
    characterId: 'dragon_knight',
    tier: 9,
    skillIds: ['basic', 'cleavingWind', 'emberBreath', 'crushingBite'],
    bias: { maxHp: 1.25, attack: 1.35, defense: 1.25, speed: 1.0, reflex: 1.1, perception: 1.0 },
    power: 1.9,
    minLevel: 14,
    maxLevel: 18,
    opening: 'A dragon knight in scorched plate points a blade at you.',
    xp: 1150,
    essenceName: 'Dragon Knight Essence',
    essenceBuffs: { maxHp: 72, attack: 7, defense: 6, speed: 4 },
  },
  {
    id: 'lich',
    name: 'Lich',
    characterId: 'lich',
    tier: 9,
    skillIds: ['basic', 'chillTouch', 'graveGrasp', 'wailingStrike'],
    bias: { perception: 1.35, reflex: 1.25, attack: 1.25, maxHp: 1.0, defense: 1.0, speed: 1.0 },
    power: 1.9,
    minLevel: 15,
    maxLevel: 19,
    opening: 'A lich regards you from a throne of bone and frost.',
    xp: 1250,
    essenceName: 'Lich Essence',
    essenceBuffs: { perception: 7, reflex: 6, attack: 6, maxHp: 54 },
  },
  {
    id: 'ancientDragon',
    name: 'Ancient Dragon',
    characterId: 'ancient_dragon',
    tier: 10,
    skillIds: ['basic', 'emberBreath', 'tailLash', 'crushingBite', 'slam'],
    bias: { maxHp: 1.5, attack: 1.5, defense: 1.35, speed: 1.0, reflex: 1.1, perception: 1.1 },
    power: 2.1,
    minLevel: 18,
    maxLevel: 25,
    opening: 'An ancient dragon fills the cavern with slow, burning breath.',
    xp: 1500,
    essenceName: 'Ancient Essence',
    essenceBuffs: { maxHp: 96, attack: 9, defense: 7 },
  },
  {
    id: 'mechTitan',
    name: 'Mech Titan',
    characterId: 'mech_titan',
    tier: 10,
    skillIds: ['basic', 'pistonPunch', 'sawArm', 'siegeFist', 'maul'],
    bias: { maxHp: 1.6, attack: 1.45, defense: 1.5, speed: 0.8, reflex: 0.85, perception: 0.9 },
    power: 2.2,
    minLevel: 20,
    maxLevel: 30,
    opening: 'A mech titan unfolds from the ruin, furnace eyes flaring.',
    xp: 1700,
    essenceName: 'Titan Essence',
    essenceBuffs: { maxHp: 108, defense: 9, attack: 8 },
  },
  {
    id: 'masterSwordsman',
    name: 'Master Swordsman',
    characterId: 'master_swordsman',
    tier: 10,
    skillIds: [
      'basic',
      'masterStrike',
      'flurry',
      'cleavingWind',
      'executioner',
      'perfectGuard',
      'sidestep',
    ],
    bias: { attack: 1.4, speed: 1.25, reflex: 1.25, perception: 1.2, maxHp: 1.15, defense: 1.2 },
    power: 1.9,
    minLevel: 1,
    boss: true,
    opening: 'The Master Swordsman steps into the ring and salutes with a naked blade.',
    xp: 2500,
    essenceName: 'Master Essence',
    essenceBuffs: { maxHp: 120, attack: 10, defense: 8, speed: 6, reflex: 6, perception: 6 },
  },
]

function buildEncounter(
  archetype: EnemyArchetype,
  enemy: CharacterTemplate,
  player: PlayerBuild,
  loot: Equipment[],
  level: number,
): Encounter {
  const gear =
    loot.length === 0
      ? ''
      : loot.length === 1
        ? fillTemplate(NARRATION.enemyGearOne, { flavor: loot[0]!.flavor })
        : fillTemplate(NARRATION.enemyGearMany, {
            count: String(loot.length),
            flavor: loot.map((item) => item.flavor).join(' '),
          })
  const difficultFight =
    statTotal(enemy.baseStats) >=
    statTotal(player.character.baseStats) * DIFFICULT_FIGHT_RATIO
      ? NARRATION.difficultFight
      : ''

  return {
    id: archetype.id,
    level,
    title: archetype.name,
    boss: archetype.boss === true,
    narration: {
      opening: archetype.opening,
      gear,
      difficultFight,
      playerInitiative: 'You seize the initiative.',
      enemyInitiative: `The ${archetype.name.toLowerCase()} seizes the initiative.`,
      tooFastPlayer: 'The attack is too fast for you to react.',
      tooFastEnemy: `The attack is too fast for the ${archetype.name.toLowerCase()} to react.`,
    },
    content: {
      skills,
      characters: {
        ...characters,
        [player.character.id]: player.character,
        [archetype.characterId]: enemy,
      },
    },
    rules: standardRules,
    combatants: [
      {
        id: 'wanderer',
        side: 'player',
        characterId: player.character.id,
        skillIds: player.skillIds,
      },
      {
        id: 'enemy',
        side: 'enemy',
        characterId: archetype.characterId,
        skillIds: archetype.skillIds,
      },
    ],
    loot,
  }
}

function rollEnemy(
  archetype: EnemyArchetype,
  player: PlayerBuild,
  random: () => number,
  level: number,
  coreWeight?: number,
): Encounter {
  const rolled = rollMonster(wanderer, random, {
    id: archetype.characterId,
    name: archetype.name,
    bias: archetype.bias,
    power: archetype.power,
    level,
  })
  const count = archetype.boss ? 4 : rollEquipmentCount(random)
  const loot = rollEquipment(
    level,
    random,
    count,
    coreWeight,
    archetype.boss ? 'legendary' : undefined,
    archetype.tier,
  )
  const gearBuffs = sumBuffs(loot.map((item) => item.buffs))
  const combined = addBuffs(rolled.baseStats, gearBuffs)
  const targetTotal = STAT_ORDER.reduce((sum, stat) => sum + rolled.baseStats[stat], 0)
  const combinedTotal = STAT_ORDER.reduce((sum, stat) => sum + combined[stat], 0)
  const scale = combinedTotal > 0 ? targetTotal / combinedTotal : 1
  const enemyStats = { ...combined }
  for (const stat of STAT_ORDER) {
    enemyStats[stat] = Math.max(1, Math.round(combined[stat] * scale))
  }
  const enemy: CharacterTemplate = { ...rolled, baseStats: enemyStats }
  return buildEncounter(archetype, enemy, player, loot, level)
}

export interface RollEncounterOptions {
  random?: () => number
  excludeId?: string
  player?: PlayerBuild
  level?: number
  coreWeight?: number
  encounters?: number
}

/** Picks an eligible enemy (optionally avoiding the last one) and rolls its gear. */
export function rollEncounter(options: RollEncounterOptions = {}): Encounter {
  const random = options.random ?? Math.random
  const level = Math.max(1, options.level ?? 1)
  const player = options.player ?? defaultPlayerBuild
  const encounters = Math.max(0, options.encounters ?? 0)

  if (encounters > BOSS_MIN_ENCOUNTERS && random() < bossChance(encounters)) {
    const boss = enemyArchetypes.find((archetype) => archetype.boss === true)
    if (boss !== undefined) {
      return rollEnemy(boss, player, random, level, options.coreWeight)
    }
  }

  const eligible = enemyArchetypes.filter(
    (archetype) =>
      archetype.boss !== true &&
      archetype.minLevel <= level &&
      (archetype.maxLevel === undefined || level <= archetype.maxLevel),
  )
  const pool = eligible.length > 0 ? eligible : enemyArchetypes.filter((a) => a.boss !== true)
  const filtered =
    options.excludeId === undefined
      ? pool
      : pool.filter((archetype) => archetype.id !== options.excludeId)
  const choices = filtered.length > 0 ? filtered : pool
  const archetype = choices[Math.floor(random() * choices.length)]!

  return rollEnemy(archetype, player, random, level, options.coreWeight)
}

/** Static default (clubber) encounter, used by tests. */
export const goblinEncounter: Encounter = buildEncounter(
  enemyArchetypes[0]!,
  rollMonster(wanderer, () => 0.5, {
    id: 'goblin',
    name: 'Goblin',
    bias: {},
    power: 1,
    level: 1,
  }),
  defaultPlayerBuild,
  [],
  1,
)
