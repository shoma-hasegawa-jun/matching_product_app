import { CoreClassType } from './Character';

export interface GrowthRequirement {
  level: number;
  experience: number;
  proficiencies: {
    type: string;
    level: number;
  }[];
}

export interface GrowthReward {
  experience: number;
  proficiencyExperience: {
    type: string;
    amount: number;
  }[];
  items?: {
    id: string;
    quantity: number;
  }[];
}

export interface GrowthStage {
  id: number;
  name: string;
  description: string;
  requirements: GrowthRequirement;
  rewards: GrowthReward;
  unlocks: {
    subClassSlots?: number;
    prestigeClasses?: string[];
    specialAbilities?: string[];
  };
}

export const GROWTH_STAGES: GrowthStage[] = [
  {
    id: 1,
    name: '初心者',
    description: 'キャラクターの基礎を築く段階です。',
    requirements: {
      level: 1,
      experience: 0,
      proficiencies: []
    },
    rewards: {
      experience: 100,
      proficiencyExperience: [
        { type: 'matching', amount: 50 },
        { type: 'quest', amount: 50 }
      ]
    },
    unlocks: {
      subClassSlots: 1
    }
  },
  {
    id: 2,
    name: '見習い',
    description: '基本的なスキルを習得する段階です。',
    requirements: {
      level: 5,
      experience: 1000,
      proficiencies: [
        { type: 'matching', level: 2 },
        { type: 'quest', level: 2 }
      ]
    },
    rewards: {
      experience: 500,
      proficiencyExperience: [
        { type: 'matching', amount: 200 },
        { type: 'quest', amount: 200 },
        { type: 'product', amount: 100 }
      ]
    },
    unlocks: {
      subClassSlots: 2
    }
  },
  {
    id: 3,
    name: '中級者',
    description: 'より高度なスキルを習得する段階です。',
    requirements: {
      level: 10,
      experience: 5000,
      proficiencies: [
        { type: 'matching', level: 4 },
        { type: 'quest', level: 4 },
        { type: 'product', level: 3 }
      ]
    },
    rewards: {
      experience: 1000,
      proficiencyExperience: [
        { type: 'matching', amount: 400 },
        { type: 'quest', amount: 400 },
        { type: 'product', amount: 300 },
        { type: 'category', amount: 200 }
      ]
    },
    unlocks: {
      subClassSlots: 3
    }
  },
  {
    id: 4,
    name: '上級者',
    description: '専門的なスキルを習得する段階です。',
    requirements: {
      level: 20,
      experience: 20000,
      proficiencies: [
        { type: 'matching', level: 6 },
        { type: 'quest', level: 6 },
        { type: 'product', level: 5 },
        { type: 'category', level: 4 }
      ]
    },
    rewards: {
      experience: 2000,
      proficiencyExperience: [
        { type: 'matching', amount: 800 },
        { type: 'quest', amount: 800 },
        { type: 'product', amount: 600 },
        { type: 'category', amount: 400 },
        { type: 'tag', amount: 300 }
      ]
    },
    unlocks: {
      subClassSlots: 4,
      prestigeClasses: ['master_chef', 'gourmet_critic']
    }
  },
  {
    id: 5,
    name: '達人',
    description: '最高峰のスキルを習得する段階です。',
    requirements: {
      level: 30,
      experience: 50000,
      proficiencies: [
        { type: 'matching', level: 8 },
        { type: 'quest', level: 8 },
        { type: 'product', level: 7 },
        { type: 'category', level: 6 },
        { type: 'tag', level: 5 }
      ]
    },
    rewards: {
      experience: 5000,
      proficiencyExperience: [
        { type: 'matching', amount: 1600 },
        { type: 'quest', amount: 1600 },
        { type: 'product', amount: 1200 },
        { type: 'category', amount: 800 },
        { type: 'tag', amount: 600 },
        { type: 'price', amount: 400 }
      ]
    },
    unlocks: {
      subClassSlots: 5,
      prestigeClasses: ['food_entrepreneur', 'culinary_researcher']
    }
  }
]; 