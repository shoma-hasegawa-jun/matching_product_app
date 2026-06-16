import { create } from 'zustand';
import { toast } from 'react-hot-toast';

export type QuestType = 'battle' | 'collection' | 'puzzle' | 'race';

export type QuestDifficulty = 'easy' | 'normal' | 'hard' | 'expert';

export interface Quest {
  id: string;
  type: QuestType;
  title: string;
  description: string;
  difficulty: QuestDifficulty;
  reward: {
    experience: number;
    gold: number;
    items?: string[];
  };
  requirements: {
    level: number;
    items?: string[];
    quests?: string[];
  };
  timeLimit?: number; // 秒単位
  progress?: {
    current: number;
    target: number;
  };
}

export interface QuestState {
  availableQuests: Quest[];
  activeQuests: Quest[];
  completedQuests: Quest[];
  questProgress: Record<string, number>;
  playerLevel: number;
  startQuest: (questId: string) => void;
  updateProgress: (questId: string, progress: number) => void;
  completeQuest: (questId: string) => void;
  resetQuests: () => void;
  setPlayerLevel: (level: number) => void;
  getDifficultyMultiplier: (difficulty: QuestDifficulty) => number;
  getAdjustedReward: (quest: Quest) => Quest["reward"];
}

// 難易度に応じた報酬倍率
const DIFFICULTY_MULTIPLIERS: Record<QuestDifficulty, number> = {
  easy: 1,
  normal: 1.5,
  hard: 2,
  expert: 3,
};

// 難易度に応じたレベル要件
const DIFFICULTY_LEVEL_REQUIREMENTS: Record<QuestDifficulty, number> = {
  easy: 1,
  normal: 5,
  hard: 10,
  expert: 20,
};

// サンプルクエスト
const SAMPLE_QUESTS: Quest[] = [
  {
    id: 'quest-1',
    type: 'battle',
    title: '初めての戦い',
    description: '弱いモンスターを倒して戦闘の基本を学ぼう',
    difficulty: 'easy',
    reward: {
      experience: 100,
      gold: 50,
      items: ['初心者の剣'],
    },
    requirements: {
      level: 1,
    },
    progress: {
      current: 0,
      target: 3,
    },
  },
  {
    id: 'quest-2',
    type: 'collection',
    title: '薬草採集',
    description: '森で薬草を集めて、回復薬を作ろう',
    difficulty: 'normal',
    reward: {
      experience: 200,
      gold: 100,
      items: ['回復薬'],
    },
    requirements: {
      level: 5,
      items: ['採集バッグ'],
    },
    progress: {
      current: 0,
      target: 5,
    },
  },
  {
    id: 'quest-3',
    type: 'puzzle',
    title: '古代の謎',
    description: '古代遺跡の謎を解き明かせ',
    difficulty: 'hard',
    reward: {
      experience: 500,
      gold: 300,
      items: ['古代の知識'],
    },
    requirements: {
      level: 10,
      quests: ['quest-1', 'quest-2'],
    },
    progress: {
      current: 0,
      target: 1,
    },
  },
  {
    id: 'quest-4',
    type: 'race',
    title: '伝説のレース',
    description: '伝説のレースに参加して優勝を目指せ',
    difficulty: 'expert',
    reward: {
      experience: 1000,
      gold: 500,
      items: ['伝説のトロフィー'],
    },
    requirements: {
      level: 20,
      quests: ['quest-3'],
    },
    progress: {
      current: 0,
      target: 1,
    },
  },
];

export const useQuestSystem = create<QuestState>((set, get) => ({
  availableQuests: SAMPLE_QUESTS,
  activeQuests: [],
  completedQuests: [],
  questProgress: {},
  playerLevel: 1,

  startQuest: (questId: string) => {
    const { availableQuests, activeQuests, playerLevel } = get();
    const quest = availableQuests.find((q) => q.id === questId);

    if (!quest) {
      toast.error('クエストが見つかりません');
      return;
    }

    if (playerLevel < quest.requirements.level) {
      toast.error(`レベル${quest.requirements.level}が必要です`);
      return;
    }

    if (activeQuests.some((q) => q.id === questId)) {
      toast.error('このクエストは既に進行中です');
      return;
    }

    set((state) => ({
      availableQuests: state.availableQuests.filter((q) => q.id !== questId),
      activeQuests: [...state.activeQuests, quest],
      questProgress: {
        ...state.questProgress,
        [questId]: 0,
      },
    }));

    toast.success(`${quest.title}を開始しました`);
  },

  updateProgress: (questId: string, progress: number) => {
    const { activeQuests, questProgress } = get();
    const quest = activeQuests.find((q) => q.id === questId);

    if (!quest) {
      toast.error('クエストが見つかりません');
      return;
    }

    const newProgress = (questProgress[questId] || 0) + progress;
    const target = quest.progress?.target || 1;

    set((state) => ({
      questProgress: {
        ...state.questProgress,
        [questId]: newProgress,
      },
    }));

    if (newProgress >= target) {
      get().completeQuest(questId);
    }
  },

  completeQuest: (questId: string) => {
    const { activeQuests } = get();
    const quest = activeQuests.find((q) => q.id === questId);
    if (!quest) return;

    set((state) => ({
      completedQuests: [...state.completedQuests, quest],
      activeQuests: state.activeQuests.filter((q) => q.id !== questId),
      questProgress: {
        ...state.questProgress,
        [questId]: 100,
      },
    }));
  },

  resetQuests: () => {
    set({
      availableQuests: SAMPLE_QUESTS,
      activeQuests: [],
      completedQuests: [],
      questProgress: {},
    });
  },

  setPlayerLevel: (level: number) => {
    set({ playerLevel: level });
  },

  getDifficultyMultiplier: (difficulty: QuestDifficulty) => {
    return DIFFICULTY_MULTIPLIERS[difficulty];
  },

  getAdjustedReward: (quest: Quest) => {
    const { playerLevel } = get();
    const difficultyMultiplier = get().getDifficultyMultiplier(quest.difficulty);
    const levelMultiplier = Math.max(1, playerLevel / 10);

    return {
      experience: Math.floor(quest.reward.experience * difficultyMultiplier * levelMultiplier),
      gold: Math.floor(quest.reward.gold * difficultyMultiplier * levelMultiplier),
      items: quest.reward.items,
    };
  },
})); 