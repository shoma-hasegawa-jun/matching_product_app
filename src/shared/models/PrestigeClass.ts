import { CoreClassType } from './Character';

export type PrestigeClassType = 
  | 'master_chef'           // 料理の達人
  | 'gourmet_critic'        // グルメ評論家
  | 'food_entrepreneur'     // 食品起業家
  | 'culinary_researcher'   // 料理研究家
  | 'food_photographer'     // フードフォトグラファー
  | 'food_stylist'         // フードスタイリスト
  | 'food_writer'          // フードライター
  | 'food_consultant';      // フードコンサルタント

export interface PrestigeClass {
  id: PrestigeClassType;
  name: string;
  description: string;
  requirements: {
    level: number;
    mainClass: CoreClassType;
    subClasses: CoreClassType[];
    matchingAccuracy: number;
  };
  bonuses: {
    matchingAccuracy: number;
    questRewards: number;
    experienceGain: number;
  };
}

export const PRESTIGE_CLASSES: Record<PrestigeClassType, PrestigeClass> = {
  master_chef: {
    id: 'master_chef',
    name: '料理の達人',
    description: '長年の経験と知識を活かし、料理の本質を見極める達人。',
    requirements: {
      level: 30,
      mainClass: 'gourmet_sommelier',
      subClasses: ['trend_hunter', 'tech_expert'],
      matchingAccuracy: 0.8
    },
    bonuses: {
      matchingAccuracy: 1.2,
      questRewards: 1.3,
      experienceGain: 1.2
    }
  },
  gourmet_critic: {
    id: 'gourmet_critic',
    name: 'グルメ評論家',
    description: '鋭い味覚と分析力で、料理の質を正確に評価する評論家。',
    requirements: {
      level: 30,
      mainClass: 'trend_hunter',
      subClasses: ['gourmet_sommelier', 'tech_expert'],
      matchingAccuracy: 0.8
    },
    bonuses: {
      matchingAccuracy: 1.3,
      questRewards: 1.2,
      experienceGain: 1.1
    }
  },
  food_entrepreneur: {
    id: 'food_entrepreneur',
    name: '食品起業家',
    description: 'ビジネスの視点で食品業界をリードする起業家。',
    requirements: {
      level: 30,
      mainClass: 'tech_expert',
      subClasses: ['gourmet_sommelier', 'trend_hunter'],
      matchingAccuracy: 0.8
    },
    bonuses: {
      matchingAccuracy: 1.1,
      questRewards: 1.4,
      experienceGain: 1.3
    }
  },
  culinary_researcher: {
    id: 'culinary_researcher',
    name: '料理研究家',
    description: '科学的な視点で料理の可能性を追求する研究家。',
    requirements: {
      level: 30,
      mainClass: 'tech_expert',
      subClasses: ['gourmet_sommelier', 'trend_hunter'],
      matchingAccuracy: 0.8
    },
    bonuses: {
      matchingAccuracy: 1.2,
      questRewards: 1.2,
      experienceGain: 1.4
    }
  },
  food_photographer: {
    id: 'food_photographer',
    name: 'フードフォトグラファー',
    description: '料理の魅力を視覚的に表現するフォトグラファー。',
    requirements: {
      level: 30,
      mainClass: 'gourmet_sommelier',
      subClasses: ['trend_hunter', 'tech_expert'],
      matchingAccuracy: 0.8
    },
    bonuses: {
      matchingAccuracy: 1.1,
      questRewards: 1.3,
      experienceGain: 1.2
    }
  },
  food_stylist: {
    id: 'food_stylist',
    name: 'フードスタイリスト',
    description: '料理の見た目を美しく演出するスタイリスト。',
    requirements: {
      level: 30,
      mainClass: 'trend_hunter',
      subClasses: ['gourmet_sommelier', 'tech_expert'],
      matchingAccuracy: 0.8
    },
    bonuses: {
      matchingAccuracy: 1.2,
      questRewards: 1.2,
      experienceGain: 1.3
    }
  },
  food_writer: {
    id: 'food_writer',
    name: 'フードライター',
    description: '料理の魅力を言葉で伝えるライター。',
    requirements: {
      level: 30,
      mainClass: 'trend_hunter',
      subClasses: ['gourmet_sommelier', 'tech_expert'],
      matchingAccuracy: 0.8
    },
    bonuses: {
      matchingAccuracy: 1.3,
      questRewards: 1.1,
      experienceGain: 1.2
    }
  },
  food_consultant: {
    id: 'food_consultant',
    name: 'フードコンサルタント',
    description: '食品業界の課題解決を支援するコンサルタント。',
    requirements: {
      level: 30,
      mainClass: 'tech_expert',
      subClasses: ['trend_hunter', 'tech_expert'],
      matchingAccuracy: 0.8
    },
    bonuses: {
      matchingAccuracy: 1.2,
      questRewards: 1.3,
      experienceGain: 1.1
    }
  }
}; 