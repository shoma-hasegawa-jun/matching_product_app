import { prisma } from '@/lib/prisma';
import { Character, CharacterStats, CoreClassType, CHARACTER_LEVELS, CORE_CLASSES, MatchingStats, PrestigeClass } from '@/shared/models/Character';
import { matchingHistoryService } from '@/features/1_matching/services/matchingHistoryService';
import { Item, ItemEffect, ItemMetadata, ItemType, ItemRarity, ITEM_TYPES, ITEM_RARITIES } from '@/shared/models/Item';

interface PrismaCharacter {
  id: string;
  userId: string;
  name: string;
  level: number;
  experience: number;
  subClassSlots: string;
  active: boolean;
  matchingBonus: number;
  questBonus: number;
  prestigeClassId: string | null;
  createdAt: Date;
  updatedAt: Date;
  mainClassId: string;
  mainClass: {
    id: string;
    name: string;
    description: string;
    targetCategory: string;
  };
  prestigeClass?: {
    id: string;
    name: string;
    description: string;
    requirements: string;
    bonuses: string;
  } | null;
  inventoryItems: Array<{
    id: string;
    quantity: number;
    item: {
      id: string;
      name: string;
      type: string;
      rarity: string;
      effects: string;
      description: string;
      stackable: boolean;
      maxStack: number | null;
      sellPrice: number;
      buyPrice: number | null;
      requiredLevel: number | null;
      iconUrl: string;
      createdAt: Date;
      updatedAt: Date;
    };
  }>;
  equippedItems: Array<{
    id: string;
    slot: string;
    item: {
      id: string;
      name: string;
      type: string;
      rarity: string;
      effects: string;
      description: string;
      stackable: boolean;
      maxStack: number | null;
      sellPrice: number;
      buyPrice: number | null;
      requiredLevel: number | null;
      iconUrl: string;
      createdAt: Date;
      updatedAt: Date;
    };
  }>;
  proficiencies: Array<{
    id: string;
    level: number;
    experience: number;
    proficiency: {
      id: string;
      type: string;
      name: string;
      description: string;
      createdAt: Date;
      updatedAt: Date;
      maxLevel: number;
      experiencePerLevel: number;
      bonusData: string;
    };
  }>;
  coins: number;
}

// Prismaの戻り値型を明示的に定義
export interface CharacterWithRelations {
  id: string;
  userId: string;
  name: string;
  mainClassId: string;
  level: number;
  experience: number;
  subClassSlots: string;
  prestigeClassId: string | null;
  active: boolean;
  matchingBonus: number;
  questBonus: number;
  coins: number;
  createdAt: Date;
  updatedAt: Date;
  mainClass: {
    id: string;
    name: string;
    description: string;
    targetCategory: string;
  };
  prestigeClass?: {
    id: string;
    name: string;
    description: string;
    requirements: string;
    bonuses: string;
  } | null;
  inventoryItems: Array<{
    id: string;
    quantity: number;
    item: {
      id: string;
      name: string;
      type: string;
      rarity: string;
      effects: string;
      description: string;
      stackable: boolean;
      maxStack: number | null;
      sellPrice: number;
      buyPrice: number | null;
      requiredLevel: number | null;
      iconUrl: string;
      createdAt: Date;
      updatedAt: Date;
    };
  }>;
  equippedItems: Array<{
    id: string;
    slot: string;
    item: {
      id: string;
      name: string;
      type: string;
      rarity: string;
      effects: string;
      description: string;
      stackable: boolean;
      maxStack: number | null;
      sellPrice: number;
      buyPrice: number | null;
      requiredLevel: number | null;
      iconUrl: string;
      createdAt: Date;
      updatedAt: Date;
    };
  }>;
  proficiencies: Array<{
    id: string;
    level: number;
    experience: number;
    proficiency: {
      id: string;
      type: string;
      name: string;
      description: string;
    };
  }>;
}

function safeItemType(type: any): ItemType {
  const allowed = [
    'weapon', 'armor', 'accessory', 'consumable', 'material', 'quest', 'special'
  ] as const;
  return (allowed.includes(type) ? type : 'special') as ItemType;
}

function safeItemRarity(rarity: any): ItemRarity {
  const allowed = [
    'common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'
  ] as const;
  return (allowed.includes(rarity) ? rarity : 'common') as ItemRarity;
}

function completeItem(item: Partial<Item> & { id: string }): Item {
  return {
    id: item.id,
    name: item.name ?? '',
    description: item.description ?? '',
    type: safeItemType(item.type),
    rarity: safeItemRarity(item.rarity),
    effects: item.effects ?? [],
    metadata: item.metadata ?? {},
    stackable: item.stackable ?? false,
    maxStack: item.maxStack ?? 1,
    sellPrice: item.sellPrice ?? 0,
    buyPrice: item.buyPrice ?? 0,
    requiredLevel: item.requiredLevel ?? 1,
    iconUrl: item.iconUrl ?? '',
    isEquippable: 'isEquippable' in item ? item.isEquippable! : false,
    isConsumable: 'isConsumable' in item ? item.isConsumable! : false,
    isQuestItem: 'isQuestItem' in item ? item.isQuestItem! : false,
    isTradeable: 'isTradeable' in item ? item.isTradeable! : false,
    isUnique: 'isUnique' in item ? item.isUnique! : false,
    isLocked: 'isLocked' in item ? item.isLocked! : false,
    isDroppable: 'isDroppable' in item ? item.isDroppable! : false,
    isSellable: 'isSellable' in item ? item.isSellable! : false,
    isBuyable: 'isBuyable' in item ? item.isBuyable! : false,
    isStackable: 'isStackable' in item ? item.isStackable! : false,
    isBound: 'isBound' in item ? item.isBound! : false,
    isExpired: 'isExpired' in item ? item.isExpired! : false,
    isActive: 'isActive' in item ? item.isActive! : true,
    isVisible: 'isVisible' in item ? item.isVisible! : true,
    isEnabled: 'isEnabled' in item ? item.isEnabled! : true,
    isDeleted: 'isDeleted' in item ? item.isDeleted! : false,
    version: 'version' in item ? item.version! : 1,
    createdAt: item.createdAt ?? new Date(),
    updatedAt: item.updatedAt ?? new Date(),
  };
}

// Prisma→アプリ型への厳密な変換
export function convertToCharacter(prismaCharacter: PrismaCharacter): Character {
  const {
    id,
    userId,
    name,
    level,
    experience,
    subClassSlots,
    active,
    createdAt,
    updatedAt,
    mainClassId,
    mainClass,
    prestigeClass,
    inventoryItems,
    equippedItems,
    proficiencies,
    coins
  } = prismaCharacter;

  return {
    id,
    userId,
    name,
    level,
    experience,
    subClassSlots: JSON.parse(subClassSlots),
    active,
    createdAt,
    updatedAt,
    mainClassId,
    class: mainClass.name,
    stats: {
      level,
      experience,
      health: 100,
      maxHealth: 100,
      mana: 100,
      maxMana: 100,
      strength: 10,
      dexterity: 10,
      intelligence: 10,
      vitality: 10,
      luck: 10,
      attack: 10,
      defense: 10,
      magicAttack: 10,
      magicDefense: 10,
      speed: 10,
      criticalRate: 5,
      criticalDamage: 150,
      dodgeRate: 5,
      blockRate: 5,
      blockDamage: 10,
      regenerationRate: 1,
      cooldownReduction: 0,
      experienceGain: 100,
      goldGain: 100,
      itemDropRate: 100,
      craftingSuccessRate: 100,
      synthesisSuccessRate: 100
    },
    proficiencies: proficiencies.map(prof => ({
      category: prof.proficiency.type,
      subCategory: prof.proficiency.type,
      value: 0,
      experience: prof.experience,
      level: prof.level,
      maxLevel: prof.proficiency.maxLevel,
      nextLevelExp: prof.proficiency.experiencePerLevel,
      totalExp: prof.experience,
      rank: 'F',
      bonus: 0,
      unlocked: true,
      lastUpdated: new Date(),
      characterId: id
    })),
    inventory: {
      items: inventoryItems.map(item => ({
        item: completeItem({
          ...item.item,
          type: safeItemType(item.item.type),
          rarity: safeItemRarity(item.item.rarity),
          effects: JSON.parse(item.item.effects),
          maxStack: item.item.maxStack ?? undefined,
          buyPrice: item.item.buyPrice ?? undefined,
          requiredLevel: item.item.requiredLevel ?? undefined
        }),
        quantity: item.quantity,
        equipped: false,
        isLocked: false,
        isBound: false,
        isExpired: false,
        isActive: true,
        isVisible: true,
        isEnabled: true,
        isDeleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        version: 1,
        metadata: {}
      })),
      maxSlots: 100,
      usedSlots: inventoryItems.length,
      gold: coins,
      lastUpdated: new Date()
    },
    equipment: {
      weapon: equippedItems.find(item => item.slot === 'weapon')?.item ? completeItem({
        ...equippedItems.find(item => item.slot === 'weapon')!.item,
        type: safeItemType(equippedItems.find(item => item.slot === 'weapon')!.item.type),
        rarity: safeItemRarity(equippedItems.find(item => item.slot === 'weapon')!.item.rarity),
        effects: JSON.parse(equippedItems.find(item => item.slot === 'weapon')!.item.effects),
        maxStack: equippedItems.find(item => item.slot === 'weapon')!.item.maxStack ?? undefined,
        buyPrice: equippedItems.find(item => item.slot === 'weapon')!.item.buyPrice ?? undefined,
        requiredLevel: equippedItems.find(item => item.slot === 'weapon')!.item.requiredLevel ?? undefined
      }) : undefined,
      armor: equippedItems.find(item => item.slot === 'armor')?.item ? completeItem({
        ...equippedItems.find(item => item.slot === 'armor')!.item,
        type: safeItemType(equippedItems.find(item => item.slot === 'armor')!.item.type),
        rarity: safeItemRarity(equippedItems.find(item => item.slot === 'armor')!.item.rarity),
        effects: JSON.parse(equippedItems.find(item => item.slot === 'armor')!.item.effects),
        maxStack: equippedItems.find(item => item.slot === 'armor')!.item.maxStack ?? undefined,
        buyPrice: equippedItems.find(item => item.slot === 'armor')!.item.buyPrice ?? undefined,
        requiredLevel: equippedItems.find(item => item.slot === 'armor')!.item.requiredLevel ?? undefined
      }) : undefined,
      accessory: equippedItems.find(item => item.slot === 'accessory')?.item ? completeItem({
        ...equippedItems.find(item => item.slot === 'accessory')!.item,
        type: safeItemType(equippedItems.find(item => item.slot === 'accessory')!.item.type),
        rarity: safeItemRarity(equippedItems.find(item => item.slot === 'accessory')!.item.rarity),
        effects: JSON.parse(equippedItems.find(item => item.slot === 'accessory')!.item.effects),
        maxStack: equippedItems.find(item => item.slot === 'accessory')!.item.maxStack ?? undefined,
        buyPrice: equippedItems.find(item => item.slot === 'accessory')!.item.buyPrice ?? undefined,
        requiredLevel: equippedItems.find(item => item.slot === 'accessory')!.item.requiredLevel ?? undefined
      }) : undefined
    },
    activeEffects: [],
    quests: [],
    achievements: [],
    lastLogin: new Date(),
    isActive: active,
    isDeleted: false,
    version: 1,
    metadata: {},
    coins,
    wallet: {
      id: id,
      balance: coins,
      currency: 'coins'
      // You can add other wallet-related properties here if needed
    } 
  };
}

export const characterService = {
  async createCharacter(userId: string, name: string, mainClassId: string): Promise<Character> {
    const character = await prisma.character.create({
      data: {
        userId,
        name,
        mainClassId,
        subClassSlots: JSON.stringify([]),
        active: true,
        matchingBonus: 0,
        questBonus: 0,
        coins: 0
      },
      include: {
        mainClass: true,
        prestigeClass: true,
        inventoryItems: {
          include: {
            item: true
          }
        },
        equippedItems: {
          include: {
            item: true
          }
        },
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });

    return convertToCharacter(character);
  },

  async getCharacters(userId: string): Promise<Character[]> {
    const characters = await prisma.character.findMany({
      where: {
        userId
      },
      include: {
        mainClass: true,
        prestigeClass: true,
        inventoryItems: {
          include: {
            item: true
          }
        },
        equippedItems: {
          include: {
            item: true
          }
        },
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });

    return characters.map(character => convertToCharacter(character));
  },

  async getActiveCharacter(userId: string): Promise<Character> {
    const character = await prisma.character.findFirst({
      where: {
        userId,
        active: true
      },
      include: {
        mainClass: true,
        prestigeClass: true,
        inventoryItems: {
          include: {
            item: true
          }
        },
        equippedItems: {
          include: {
            item: true
          }
        },
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });

    if (!character) {
      throw new Error('Active character not found');
    }

    return convertToCharacter(character);
  },

  async setActiveCharacter(userId: string, characterId: string): Promise<Character> {
    // 現在アクティブなキャラクターを非アクティブにする
    await prisma.character.updateMany({
      where: {
        userId,
        active: true
      },
      data: {
        active: false
      }
    });

    // 指定されたキャラクターをアクティブにする
    const character = await prisma.character.update({
      where: {
        id: characterId
      },
      data: {
        active: true
      },
      include: {
        mainClass: true,
        prestigeClass: true,
        inventoryItems: {
          include: {
            item: true
          }
        },
        equippedItems: {
          include: {
            item: true
          }
        },
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });

    return convertToCharacter(character);
  },

  async addExperience(characterId: string, amount: number): Promise<Character> {
    const character = await prisma.character.update({
      where: {
        id: characterId
      },
      data: {
        experience: {
          increment: amount
        }
      },
      include: {
        mainClass: true,
        prestigeClass: true,
        inventoryItems: {
          include: {
            item: true
          }
        },
        equippedItems: {
          include: {
            item: true
          }
        },
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });

    return convertToCharacter(character);
  },

  async addProficiency(characterId: string, subCategory: string, value: number): Promise<void> {
    const proficiency = await prisma.characterProficiency.upsert({
      where: {
        characterId_proficiencyId: {
          characterId,
          proficiencyId: subCategory
        }
      },
      update: {
        level: {
          increment: value
        }
      },
      create: {
        characterId,
        proficiencyId: subCategory,
        level: value
      }
    });

    // プレステージクラスの解放条件をチェック
    await this.checkPrestigeClassUnlock(characterId, subCategory, proficiency.level);
  },

  async checkPrestigeClassUnlock(characterId: string, subCategory: string, proficiencyValue: number): Promise<void> {
    const prestigeClasses = await prisma.prestigeClass.findMany({
      where: {
        requirements: {
          contains: JSON.stringify({ requiredSubCategory: subCategory })
        }
      }
    });

    for (const prestigeClass of prestigeClasses) {
      const requirements = prestigeClass.requirements as any;
      if (proficiencyValue >= requirements.requiredProficiency) {
        await prisma.learnedPrestigeClass.upsert({
          where: {
            characterId_prestigeClassId: {
              characterId,
              prestigeClassId: prestigeClass.id
            }
          },
          update: {},
          create: {
            characterId,
            prestigeClassId: prestigeClass.id
          }
        });
      }
    }
  },

  async getCharacterStats(characterId: string): Promise<MatchingStats> {
    const character = await prisma.character.findUnique({
      where: { id: characterId },
      include: {
        proficiencies: {
          include: {
            proficiency: true
          }
        },
        learnedPrestigeClasses: {
          include: {
            prestigeClass: true
          }
        }
      }
    });

    if (!character) {
      throw new Error('キャラクターが見つかりません。');
    }

    const matchingAccuracy = await matchingHistoryService.analyzeMatchingAccuracy(characterId);

    return {
      totalMatches: matchingAccuracy.totalMatches,
      successfulMatches: matchingAccuracy.successfulMatches,
      matchAccuracy: matchingAccuracy.accuracyRate,
      categoryAccuracy: matchingAccuracy.categoryAccuracy,
      tagAccuracy: matchingAccuracy.tagAccuracy,
      questsCompleted: 0,
      totalExperience: character.experience,
      itemsCollected: 0,
      coinsEarned: 0,
      proficiencies: character.proficiencies.map(prof => ({
        category: prof.proficiency.type,
        subCategory: prof.proficiency.type,
        value: 0,
        experience: prof.experience,
        level: prof.level,
        maxLevel: prof.proficiency.maxLevel,
        nextLevelExp: prof.proficiency.experiencePerLevel,
        totalExp: prof.experience,
        rank: 'F',
        bonus: 0,
        unlocked: true,
        lastUpdated: new Date(),
        characterId: characterId
      })),
      learnedPrestigeClasses: character.learnedPrestigeClasses.map((lpc: { prestigeClassId: string }) => lpc.prestigeClassId)
    };
  },

  async deleteCharacter(characterId: string): Promise<Character> {
    const character = await prisma.character.delete({
      where: { id: characterId },
      include: {
        mainClass: true,
        prestigeClass: true,
        inventoryItems: {
          include: {
            item: true
          }
        },
        equippedItems: {
          include: {
            item: true
          }
        },
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });
    return convertToCharacter(character);
  },

  calculateLevel(experience: number): number {
    const level = CHARACTER_LEVELS.find(level => experience < level.experienceRequired);
    return level ? level.level - 1 : 50; // レベル50が上限
  },

  async getCharacter(id: string): Promise<Character> {
    const character = await prisma.character.findUnique({
      where: { id },
      include: {
        mainClass: true,
        prestigeClass: true,
        inventoryItems: {
          include: {
            item: true
          }
        },
        equippedItems: {
          include: {
            item: true
          }
        },
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });

    if (!character) {
      throw new Error('Character not found');
    }

    return convertToCharacter(character);
  },

  async getCharacterBalance(characterId: string): Promise<number> {
    const character = await prisma.character.findUnique({
      where: {
        id: characterId
      },
      select: {
        coins: true
      }
    });

    return character?.coins || 0;
  },

  async updateCharacterBalance(characterId: string, amount: number): Promise<Character> {
    const character = await prisma.character.update({
      where: {
        id: characterId
      },
      data: {
        coins: amount
      },
      include: {
        mainClass: true,
        prestigeClass: true,
        inventoryItems: {
          include: {
            item: true
          }
        },
        equippedItems: {
          include: {
            item: true
          }
        },
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });

    return convertToCharacter(character);
  },

  async addCoins(characterId: string, amount: number): Promise<Character> {
    const character = await prisma.character.update({
      where: {
        id: characterId
      },
      data: {
        coins: {
          increment: amount
        }
      },
      include: {
        mainClass: true,
        prestigeClass: true,
        inventoryItems: {
          include: {
            item: true
          }
        },
        equippedItems: {
          include: {
            item: true
          }
        },
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });

    return convertToCharacter(character);
  },

  async getCharacterCoins(characterId: string): Promise<number> {
    const character = await prisma.character.findUnique({
      where: {
        id: characterId
      },
      select: {
        coins: true
      }
    });

    return character?.coins || 0;
  },

  async updateCharacterCoins(characterId: string, amount: number): Promise<Character> {
    const character = await prisma.character.update({
      where: {
        id: characterId
      },
      data: {
        coins: amount
      },
      include: {
        mainClass: true,
        prestigeClass: true,
        inventoryItems: {
          include: {
            item: true
          }
        },
        equippedItems: {
          include: {
            item: true
          }
        },
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });

    return convertToCharacter(character);
  },

  async addCharacterBalance(characterId: string, amount: number): Promise<Character> {
    const character = await prisma.character.update({
      where: {
        id: characterId
      },
      data: {
        coins: {
          increment: amount
        }
      },
      include: {
        mainClass: true,
        prestigeClass: true,
        inventoryItems: {
          include: {
            item: true
          }
        },
        equippedItems: {
          include: {
            item: true
          }
        },
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });

    return convertToCharacter(character);
  },

  updateBalance: async (characterId: string, amount: number): Promise<number> => {
    // TODO: 実際のAPI呼び出しを実装
    return amount;
  }
}; 