export type AchievementCategory =
  | "battle"      // 戦闘関連
  | "collection"  // 収集関連
  | "quest"       // クエスト関連
  | "social"      // ソーシャル関連
  | "special";    // 特別な達成

export type AchievementRarity =
  | "common"      // 普通
  | "uncommon"    // 珍しい
  | "rare"        // レア
  | "epic"        // エピック
  | "legendary";  // 伝説

export interface Achievement {
  id: string;
  name: string;
  description: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  requirement: number;  // 達成に必要な数値
  reward: {
    experience: number;
    gold: number;
    specialReward?: string;
  };
  isHidden: boolean;    // 隠しアチーブメントかどうか
  icon?: string;        // アチーブメントのアイコン
}

export interface AchievementProgress {
  currentValue: number;
  isCompleted: boolean;
  completedAt?: Date;
}

export interface AchievementState {
  achievements: Record<string, AchievementProgress>;
  unlockedAchievements: string[];
  totalPoints: number;
}

// アチーブメントの定義
export const ACHIEVEMENTS: Achievement[] = [
  // 戦闘関連
  {
    id: "battle_1",
    name: "初めての戦い",
    description: "最初のモンスターを倒す",
    category: "battle",
    rarity: "common",
    requirement: 1,
    reward: {
      experience: 100,
      gold: 50
    },
    isHidden: false
  },
  {
    id: "battle_2",
    name: "戦士への道",
    description: "10体のモンスターを倒す",
    category: "battle",
    rarity: "uncommon",
    requirement: 10,
    reward: {
      experience: 500,
      gold: 200
    },
    isHidden: false
  },
  // 収集関連
  {
    id: "collection_1",
    name: "収集家",
    description: "10個のアイテムを収集する",
    category: "collection",
    rarity: "common",
    requirement: 10,
    reward: {
      experience: 200,
      gold: 100
    },
    isHidden: false
  },
  // クエスト関連
  {
    id: "quest_1",
    name: "冒険の始まり",
    description: "最初のクエストを完了する",
    category: "quest",
    rarity: "common",
    requirement: 1,
    reward: {
      experience: 150,
      gold: 75
    },
    isHidden: false
  }
];

// アチーブメントの進捗を更新する関数
export const updateAchievementProgress = (
  state: AchievementState,
  achievementId: string,
  newValue: number
): AchievementState => {
  const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
  if (!achievement) return state;

  const currentProgress = state.achievements[achievementId] || {
    currentValue: 0,
    isCompleted: false
  };

  const updatedProgress = {
    ...currentProgress,
    currentValue: Math.min(newValue, achievement.requirement),
    isCompleted: newValue >= achievement.requirement,
    completedAt: newValue >= achievement.requirement && !currentProgress.isCompleted
      ? new Date()
      : currentProgress.completedAt
  };

  const unlockedAchievements = updatedProgress.isCompleted && !currentProgress.isCompleted
    ? [...state.unlockedAchievements, achievementId]
    : state.unlockedAchievements;

  return {
    ...state,
    achievements: {
      ...state.achievements,
      [achievementId]: updatedProgress
    },
    unlockedAchievements,
    totalPoints: calculateTotalPoints({
      ...state.achievements,
      [achievementId]: updatedProgress
    })
  };
};

// アチーブメントの進捗を取得する関数
export const getAchievementProgress = (
  state: AchievementState,
  achievementId: string
): AchievementProgress | undefined => {
  return state.achievements[achievementId];
};

// アチーブメントの報酬を取得する関数
export const getAchievementReward = (achievementId: string) => {
  const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
  return achievement?.reward;
};

// 合計ポイントを計算する関数
const calculateTotalPoints = (achievements: Record<string, AchievementProgress>): number => {
  return Object.entries(achievements).reduce((total, [id, progress]) => {
    const achievement = ACHIEVEMENTS.find(a => a.id === id);
    if (!achievement || !progress.isCompleted) return total;

    const rarityPoints = {
      common: 10,
      uncommon: 25,
      rare: 50,
      epic: 100,
      legendary: 250
    };

    return total + rarityPoints[achievement.rarity];
  }, 0);
};

// 初期状態を作成する関数
export const createInitialAchievementState = (): AchievementState => {
  const initialAchievements: Record<string, AchievementProgress> = {};
  ACHIEVEMENTS.forEach(achievement => {
    initialAchievements[achievement.id] = {
      currentValue: 0,
      isCompleted: false
    };
  });

  return {
    achievements: initialAchievements,
    unlockedAchievements: [],
    totalPoints: 0
  };
}; 