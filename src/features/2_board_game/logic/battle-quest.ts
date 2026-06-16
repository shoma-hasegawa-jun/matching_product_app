import { Quest, QuestDifficulty } from "./quest-system";

export interface Monster {
  id: string;
  name: string;
  level: number;
  hp: number;
  attack: number;
  defense: number;
  experience: number;
  gold: number;
}

export interface BattleState {
  monster: Monster;
  playerHp: number;
  playerAttack: number;
  playerDefense: number;
  isPlayerTurn: boolean;
  battleLog: string[];
}

const DIFFICULTY_STAT_MULTIPLIERS: Record<QuestDifficulty, number> = {
  easy: 0.8,
  normal: 1,
  hard: 1.5,
  expert: 2,
};

const SAMPLE_MONSTERS: Monster[] = [
  {
    id: "monster-1",
    name: "スライム",
    level: 1,
    hp: 50,
    attack: 10,
    defense: 5,
    experience: 20,
    gold: 10,
  },
  {
    id: "monster-2",
    name: "ゴブリン",
    level: 3,
    hp: 80,
    attack: 15,
    defense: 8,
    experience: 40,
    gold: 20,
  },
  {
    id: "monster-3",
    name: "オーク",
    level: 5,
    hp: 120,
    attack: 20,
    defense: 12,
    experience: 60,
    gold: 30,
  },
  {
    id: "monster-4",
    name: "ドラゴン",
    level: 10,
    hp: 200,
    attack: 30,
    defense: 20,
    experience: 100,
    gold: 50,
  },
];

export const createBattleState = (quest: Quest, playerLevel: number): BattleState => {
  const availableMonsters = SAMPLE_MONSTERS.filter(m => m.level <= playerLevel + 2);
  const monster = availableMonsters[Math.floor(Math.random() * availableMonsters.length)];
  const multiplier = DIFFICULTY_STAT_MULTIPLIERS[quest.difficulty];

  return {
    monster: {
      ...monster,
      hp: Math.floor(monster.hp * multiplier),
      attack: Math.floor(monster.attack * multiplier),
      defense: Math.floor(monster.defense * multiplier),
    },
    playerHp: 50 + playerLevel * 10,
    playerAttack: 15 + playerLevel * 2,
    playerDefense: 10 + playerLevel,
    isPlayerTurn: true,
    battleLog: [`${monster.name}が現れた！`],
  };
};

export const calculateDamage = (attacker: { attack: number }, defender: { defense: number }): number => {
  const baseDamage = attacker.attack - defender.defense;
  const randomFactor = 0.8 + Math.random() * 0.4;
  return Math.max(1, Math.floor(baseDamage * randomFactor));
};

export const processPlayerTurn = (state: BattleState): BattleState => {
  const damage = calculateDamage({ attack: state.playerAttack }, { defense: state.monster.defense });
  return {
    ...state,
    monster: { ...state.monster, hp: Math.max(0, state.monster.hp - damage) },
    isPlayerTurn: false,
    battleLog: [...state.battleLog, `あなたの攻撃！${state.monster.name}に${damage}のダメージ！`],
  };
};

export const processMonsterTurn = (state: BattleState): BattleState => {
  const damage = calculateDamage({ attack: state.monster.attack }, { defense: state.playerDefense });
  return {
    ...state,
    playerHp: Math.max(0, state.playerHp - damage),
    isPlayerTurn: true,
    battleLog: [...state.battleLog, `${state.monster.name}の攻撃！あなたは${damage}のダメージを受けた！`],
  };
};

export const isBattleOver = (state: BattleState): boolean => {
  return state.monster.hp <= 0 || state.playerHp <= 0;
};

export const getBattleResult = (state: BattleState): { victory: boolean; experience: number; gold: number } => {
  return {
    victory: state.monster.hp <= 0,
    experience: state.monster.experience,
    gold: state.monster.gold,
  };
}; 