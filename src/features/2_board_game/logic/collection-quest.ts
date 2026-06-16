import { unique } from "next/dist/build/utils";
import { Quest, QuestDifficulty } from "./quest-system";

export type CollectibleItemRarity = 
  | "common"      // 普通
  | "uncommon"    // 珍しい
  | "rare"        // レア
  | "epic"        // エピック
  | "legendary"   // 伝説
  | "mythic"      // 神話
  | "divine";     // 神級

export type ItemType =
  | "healing" // 回復アイテム
  | "buff" // 能力値アップ
  | "exp" // 経験値倍率
  | "revive" // 復活
  | "drop" // ドロップ率
  | "skill" // スキル解放
  | "status"; // ステータス上昇

export type SpecialEffect = {
  id: string;
  name: string;
  description: string;
  duration: number;  // 効果の持続ターン数（0は永続）
  value: number;     // 効果の強さ
  type: ItemType; // アイテムの種類を追加
};

export interface CollectibleItem {
  id: string;
  name: string;
  description: string;
  rarity: CollectibleItemRarity;
  value: number;
  imageUrl?: string;
  specialEffects?: SpecialEffect[];
  type: ItemType; // アイテムの種類を追加
}

export interface CollectionState {
  items: CollectibleItem[];
  collectedItems: CollectibleItem[];
  collectionProgress: number;
  collectionLog: string[];
  activeEffects: {
    [key in ItemType]?: {
      effect: SpecialEffect;
      remainingTurns: number;
    };
  };
}

// 難易度に応じたドロップ率の設定
const DIFFICULTY_DROP_RATES = {
  easy: {
    common: 0.6,
    uncommon: 0.3,
    rare: 0.08,
    epic: 0.015,
    legendary: 0.0,
    mythic: 0.0,
    divine: 0.0,
  },
  normal: {
    common: 0.5,
    uncommon: 0.35,
    rare: 0.12,
    epic: 0.025,
    legendary: 0.0,
    mythic: 0.0,
    divine: 0.0,
  },
  hard: {
    common: 0.4,
    uncommon: 0.4,
    rare: 0.15,
    epic: 0.04,
    legendary: 0.001,
    mythic: 0.00001,
    divine: 0.0,
  },
  expert: {
    common: 0.3,
    uncommon: 0.45,
    rare: 0.2,
    epic: 0.05,
    legendary: 0.01,
    mythic: 0.001,
    divine: 0.00001,
  },
};

// レアリティごとの価値倍率
const RARITY_VALUE_MULTIPLIER = {
  common: 1,
  uncommon: 3,
  rare: 10,
  epic: 30,
  legendary: 100,
  mythic: 300,
  divine: 1000,
};

// レアリティごとの特殊効果
const RARITY_SPECIAL_EFFECTS: Record<CollectibleItemRarity, SpecialEffect[]> = {
  common: [
    {
      id: "common_1",
      name: "小さな癒し",
      description: "HPを少し回復する",
      duration: 0,
      value: 10,
      type: "healing"
    }
  ],
  uncommon: [
    {
      id: "uncommon_1",
      name: "癒しの光",
      description: "HPを中程度回復する",
      duration: 0,
      value: 30,
      type: "healing"
    },
    {
      id: "uncommon_2",
      name: "防御の祝福",
      description: "一時的に防御力が上昇する",
      duration: 3,
      value: 20,
      type: "buff"
    }
  ],
  rare: [
    {
      id: "rare_1",
      name: "癒しの泉",
      description: "HPを大きく回復する",
      duration: 0,
      value: 100,
      type: "healing"
    },
    {
      id: "rare_2",
      name: "攻撃の祝福",
      description: "一時的に攻撃力が上昇する",
      duration: 3,
      value: 30,
      type: "buff"
    },
    {
      id: "rare_3",
      name: "経験の光",
      description: "獲得経験値が上昇する",
      duration: 1,
      value: 50,
      type: "exp"
    }
  ],
  epic: [
    {
      id: "epic_1",
      name: "完全癒し",
      description: "HPを完全回復する",
      duration: 0,
      value: 1000,
      type: "healing"
    },
    {
      id: "epic_2",
      name: "全能の祝福",
      description: "一時的に全能力が上昇する",
      duration: 3,
      value: 40,
      type: "buff"
    },
    {
      id: "epic_3",
      name: "幸運の加護",
      description: "レアアイテムのドロップ率が上昇する",
      duration: 1,
      value: 2,
      type: "drop"
    },
    {
      id: "epic_4",
      name: "経験の泉",
      description: "獲得経験値が大幅に上昇する",
      duration: 1,
      value: 100,
      type: "exp"
    }
  ],
  legendary: [
    {
      id: "legendary_1",
      name: "蘇生の光",
      description: "戦闘不能時に蘇生できる",
      duration: 0,
      value: 1,
      type: "revive"
    },
    {
      id: "legendary_2",
      name: "伝説の祝福",
      description: "一時的に全能力が大幅に上昇する",
      duration: 5,
      value: 80,
      type: "buff"
    },
    {
      id: "legendary_3",
      name: "伝説の幸運",
      description: "レアアイテムのドロップ率が大幅に上昇する",
      duration: 1,
      value: 3,
      type: "drop"
    },
    {
      id: "legendary_4",
      name: "伝説の経験",
      description: "獲得経験値が超大幅に上昇する",
      duration: 1,
      value: 200,
      type: "exp"
    },
    {
      id: "legendary_5",
      name: "伝説の力",
      description: "全ステータスが永続上昇する",
      duration: 0,
      value: 50,
      type: "status"
    }
  ],
  mythic: [
    {
      id: "mythic_1",
      name: "完全蘇生",
      description: "戦闘不能時に完全回復して蘇生できる",
      duration: 0,
      value: 1,
      type: "revive"
    },
    {
      id: "mythic_2",
      name: "神話の祝福",
      description: "一時的に全能力が超大幅に上昇する",
      duration: 7,
      value: 150,
      type: "buff"
    },
    {
      id: "mythic_3",
      name: "神話の幸運",
      description: "レアアイテムのドロップ率が超大幅に上昇する",
      duration: 1,
      value: 5,
      type: "drop"
    },
    {
      id: "mythic_4",
      name: "神話の経験",
      description: "獲得経験値が超大幅に上昇する",
      duration: 1,
      value: 500,
      type: "exp"
    },
    {
      id: "mythic_5",
      name: "神話の力",
      description: "全ステータスが超大幅に永続上昇する",
      duration: 0,
      value: 100,
      type: "status"
    },
    {
      id: "mythic_6",
      name: "神話の技",
      description: "新しい特殊スキルを解放する",
      duration: 0,
      value: 1,
      type: "skill"
    }
  ],
  divine: [
    {
      id: "divine_1",
      name: "神の加護",
      description: "戦闘不能時に完全回復して蘇生できる",
      duration: 0,
      value: 3,
      type: "revive"
    },
    {
      id: "divine_2",
      name: "神の祝福",
      description: "一時的に全能力が神レベルで上昇する",
      duration: 10,
      value: 300,
      type: "buff"
    },
    {
      id: "divine_3",
      name: "神の幸運",
      description: "レアアイテムのドロップ率が神レベルで上昇する",
      duration: 1,
      value: 10,
      type: "drop"
    },
    {
      id: "divine_4",
      name: "神の経験",
      description: "獲得経験値が神レベルで上昇する",
      duration: 1,
      value: 1000,
      type: "exp"
    },
    {
      id: "divine_5",
      name: "神の力",
      description: "全ステータスが神レベルで永続上昇する",
      duration: 0,
      value: 200,
      type: "status"
    },
    {
      id: "divine_6",
      name: "神の技",
      description: "全ての特殊スキルを解放する",
      duration: 0,
      value: 999,
      type: "skill"
    },
    {
      id: "divine_7",
      name: "神の祝福",
      description: "全てのステータスが神レベルで永続上昇し、全ての特殊スキルを解放する",
      duration: 0,
      value: 500,
      type: "status"
    }
  ]
};

// サンプルの収集アイテム
const SAMPLE_ITEMS: CollectibleItem[] = [
  {
    id: "item1",
    name: "普通の石",
    description: "どこにでもある普通の石",
    rarity: "common",
    value: 1,
    specialEffects: RARITY_SPECIAL_EFFECTS.common,
    type: "healing"
  },
  {
    id: "item2",
    name: "光る石",
    description: "少し光る不思議な石",
    rarity: "uncommon",
    value: 3,
    specialEffects: RARITY_SPECIAL_EFFECTS.uncommon,
    type: "healing"
  },
  {
    id: "item3",
    name: "宝石",
    description: "美しく輝く宝石",
    rarity: "rare",
    value: 10,
    specialEffects: RARITY_SPECIAL_EFFECTS.rare,
    type: "healing"
  },
  {
    id: "item4",
    name: "伝説の宝石",
    description: "伝説に語り継がれる宝石",
    rarity: "epic",
    value: 30,
    specialEffects: RARITY_SPECIAL_EFFECTS.epic,
    type: "exp"
  },
  {
    id: "item5",
    name: "神話の宝玉",
    description: "神話に登場する宝玉",
    rarity: "legendary",
    value: 100,
    specialEffects: RARITY_SPECIAL_EFFECTS.legendary,
    type: "revive"
  },
  {
    id: "item6",
    name: "神の欠片",
    description: "神の力が宿る欠片",
    rarity: "mythic",
    value: 3000,
    specialEffects: RARITY_SPECIAL_EFFECTS.mythic,
    type: "skill"
  },
  {
    id: "item7",
    name: "神の心臓",
    description: "God of heart",
    rarity: "divine",
    value: 100000,
    specialEffects: RARITY_SPECIAL_EFFECTS.divine,
    type: "revive"
  },
];

// レアリティに応じた色を取得
export const getRarityColor = (rarity: CollectibleItemRarity): string => {
  switch (rarity) {
    case "common":
      return "text-gray-500";
    case "uncommon":
      return "text-green-500";
    case "rare":
      return "text-blue-500";
    case "epic":
      return "text-purple-500";
    case "legendary":
      return "text-orange-500";
    case "mythic":
      return "text-red-500";
    case "divine":
      return "text-yellow-500";
    default:
      return "text-gray-500";
  }
};

// レアリティに応じた日本語名を取得
export const getRarityName = (rarity: CollectibleItemRarity): string => {
  switch (rarity) {
    case "common":
      return "普通";
    case "uncommon":
      return "珍しい";
    case "rare":
      return "レア";
    case "epic":
      return "エピック";
    case "legendary":
      return "伝説";
    case "mythic":
      return "神話";
    case "divine":
      return "神級";
    default:
      return "不明";
  }
};

// 収集状態の初期化
export const createCollectionState = (quest: Quest): CollectionState => {
  return {
    items: [...SAMPLE_ITEMS],
    collectedItems: [],
    collectionProgress: 0,
    collectionLog: ["収集クエストを開始しました。"],
    activeEffects: {}
  };
};

// 効果の解除システム
export const removeEffect = (
  effectType: ItemType,
  currentState: CollectionState
): CollectionState => {
  const newState = { ...currentState };
  const effect = newState.activeEffects[effectType];

  if (effect) {
    newState.collectionLog.push(
      `特殊効果「${effect.effect.name}」が解除されました。`
    );
    delete newState.activeEffects[effectType];
  }

  return newState;
};

// ターン経過による効果の更新
export const updateEffects = (currentState: CollectionState): CollectionState => {
  const newState = { ...currentState };
  const expiredEffects: ItemType[] = [];

  // 各効果の残りターンを更新
  Object.entries(newState.activeEffects).forEach(([type, effect]) => {
    if (effect.remainingTurns > 0) {
      effect.remainingTurns--;
      if (effect.remainingTurns === 0) {
        expiredEffects.push(type as ItemType);
      }
    }
  });

  // 期限切れの効果を解除
  expiredEffects.forEach(type => {
    newState.collectionLog.push(
      `特殊効果「${newState.activeEffects[type]?.effect.name}」の効果が切れました。`
    );
    delete newState.activeEffects[type];
  });

  return newState;
};

// 効果の適用ロジックを更新
export const applySpecialEffects = (
  item: CollectibleItem,
  currentState: CollectionState
): CollectionState => {
  if (!item.specialEffects) return currentState;

  let newState = { ...currentState };
  const appliedEffects: string[] = [];
  
  for (const effect of item.specialEffects) {
    // 同じ種類の効果が既に適用されているかチェック
    const existingEffect = newState.activeEffects[effect.type];
    if (existingEffect) {
      // 既存の効果を解除
      newState = removeEffect(effect.type, newState);
      newState.collectionLog.push(
        `${item.name}の特殊効果「${effect.name}」が発動し、既存の効果を上書きしました。`
      );
    }

    // 効果の適用ロジック
    switch (effect.id) {
      // 回復系効果
      case "common_1":
      case "uncommon_1":
      case "rare_1":
      case "epic_1":
        newState.collectionLog.push(
          `${item.name}の特殊効果「${effect.name}」が発動し、HPが${effect.value}回復しました！`
        );
        appliedEffects.push(effect.name);
        break;

      // 一時的な防御力上昇
      case "uncommon_2":
        newState.collectionLog.push(
          `${item.name}の特殊効果「${effect.name}」が発動し、${effect.duration}ターンの間、防御力が${effect.value}%上昇しました！`
        );
        appliedEffects.push(effect.name);
        newState.activeEffects[effect.type] = {
          effect,
          remainingTurns: effect.duration
        };
        break;

      // 一時的な攻撃力上昇
      case "rare_2":
        newState.collectionLog.push(
          `${item.name}の特殊効果「${effect.name}」が発動し、${effect.duration}ターンの間、攻撃力が${effect.value}%上昇しました！`
        );
        appliedEffects.push(effect.name);
        newState.activeEffects[effect.type] = {
          effect,
          remainingTurns: effect.duration
        };
        break;

      // 経験値獲得量上昇
      case "rare_3":
      case "epic_4":
      case "legendary_4":
      case "mythic_4":
      case "divine_4":
        newState.collectionLog.push(
          `${item.name}の特殊効果「${effect.name}」が発動し、次のバトルで獲得経験値が${effect.value}%上昇します！`
        );
        appliedEffects.push(effect.name);
        newState.activeEffects[effect.type] = {
          effect,
          remainingTurns: effect.duration
        };
        break;

      // 一時的な全能力上昇
      case "epic_2":
      case "legendary_2":
      case "mythic_2":
      case "divine_2":
        newState.collectionLog.push(
          `${item.name}の特殊効果「${effect.name}」が発動し、${effect.duration}ターンの間、全能力が${effect.value}%上昇しました！`
        );
        appliedEffects.push(effect.name);
        newState.activeEffects[effect.type] = {
          effect,
          remainingTurns: effect.duration
        };
        break;

      // ドロップ率上昇
      case "epic_3":
      case "legendary_3":
      case "mythic_3":
      case "divine_3":
        newState.collectionLog.push(
          `${item.name}の特殊効果「${effect.name}」が発動し、次の収集でレアアイテムのドロップ率が${effect.value}倍になります！`
        );
        appliedEffects.push(effect.name);
        newState.activeEffects[effect.type] = {
          effect,
          remainingTurns: effect.duration
        };
        break;

      // 蘇生効果
      case "legendary_1":
      case "mythic_1":
      case "divine_1":
        newState.collectionLog.push(
          `${item.name}の特殊効果「${effect.name}」が発動し、戦闘不能時に${effect.value}回${effect.id === "mythic_1" || effect.id === "divine_1" ? "完全回復して" : ""}蘇生できるようになりました！`
        );
        appliedEffects.push(effect.name);
        newState.activeEffects[effect.type] = {
          effect,
          remainingTurns: effect.duration
        };
        break;

      // 全ステータス永続上昇
      case "legendary_5":
      case "mythic_5":
      case "divine_5":
        newState.collectionLog.push(
          `${item.name}の特殊効果「${effect.name}」が発動し、全ステータスが${effect.value}%永続上昇しました！`
        );
        appliedEffects.push(effect.name);
        newState.activeEffects[effect.type] = {
          effect,
          remainingTurns: effect.duration
        };
        break;

      // 特殊スキル解放
      case "mythic_6":
      case "divine_6":
        newState.collectionLog.push(
          `${item.name}の特殊効果「${effect.name}」が発動し、${effect.id === "divine_6" ? "全ての" : "新しい"}特殊スキルを${effect.id === "divine_6" ? "" : effect.value + "つ"}解放しました！`
        );
        appliedEffects.push(effect.name);
        newState.activeEffects[effect.type] = {
          effect,
          remainingTurns: effect.duration
        };
        break;

      // 神の祝福
      case "divine_7":
        newState.collectionLog.push(
          `${item.name}の特殊効果「${effect.name}」が発動し、全てのステータスが${effect.value}%永続上昇し、全ての特殊スキルを解放しました！`
        );
        appliedEffects.push(effect.name);
        newState.activeEffects[effect.type] = {
          effect,
          remainingTurns: effect.duration
        };
        break;
    }
  }

  // 効果の適用結果をまとめて表示
  if (appliedEffects.length > 0) {
    newState.collectionLog.push(
      `\n${item.name}から以下の特殊効果が発動しました：\n${appliedEffects.join("\n")}`
    );
  }

  return newState;
};

// 収集の試行
export const attemptCollection = (
  state: CollectionState,
  quest: Quest
): CollectionState => {
  const difficulty = quest.difficulty || "normal";
  const dropRates = DIFFICULTY_DROP_RATES[difficulty];
  
  // ランダムな数値を生成してレアリティを決定
  const random = Math.random();
  let selectedRarity: CollectibleItemRarity = "common";
  let cumulativeRate = 0;

  for (const [rarity, rate] of Object.entries(dropRates)) {
    cumulativeRate += rate;
    if (random <= cumulativeRate) {
      selectedRarity = rarity as CollectibleItemRarity;
      break;
    }
  }

  // 選択されたレアリティのアイテムをランダムに選択
  const availableItems = state.items.filter(
    (item) => item.rarity === selectedRarity
  );
  const selectedItem = availableItems[Math.floor(Math.random() * availableItems.length)];

  // 収集の成功判定（難易度に応じた成功率）
  const successRate = {
    easy: 0.8,
    normal: 0.6,
    hard: 0.4,
    expert: 0.2,
  }[difficulty];

  const isSuccess = Math.random() <= successRate;

  if (isSuccess && selectedItem) {
    const newState = {
      ...state,
      collectedItems: [...state.collectedItems, selectedItem],
      collectionProgress: state.collectionProgress + 1,
      collectionLog: [
        ...state.collectionLog,
        `${selectedItem.name}を収集しました！（${getRarityName(selectedItem.rarity)}、価値: ${selectedItem.value}）`,
      ],
    };

    // 特殊効果の適用
    return applySpecialEffects(selectedItem, newState);
  } else {
    return {
      ...state,
      collectionLog: [
        ...state.collectionLog,
        "収集に失敗しました...",
      ],
    };
  }
};

// 収集の完了判定
export const isCollectionComplete = (
  state: CollectionState,
  quest: Quest
): boolean => {
  return state.collectionProgress >= (quest.progress?.target || 1);
};

// 収集結果の取得
export const getCollectionResult = (state: CollectionState) => {
  const totalValue = state.collectedItems.reduce(
    (sum, item) => sum + item.value,
    0
  );

  // レアリティごとの収集数を集計
  const rarityCounts = state.collectedItems.reduce((acc, item) => {
    acc[item.rarity] = (acc[item.rarity] || 0) + 1;
    return acc;
  }, {} as Record<CollectibleItemRarity, number>);

  return {
    totalValue,
    itemCount: state.collectedItems.length,
    rarityCounts,
    success: true,
  };
}; 