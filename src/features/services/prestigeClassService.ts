import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { PrestigeClass, PRESTIGE_CLASSES } from '@/shared/models/PrestigeClass';
import { matchingHistoryService } from '@/features/1_matching/services/matchingHistoryService';

const characterWithRelations = Prisma.validator<Prisma.CharacterDefaultArgs>()({
    include: {
      mainClass: true,
      proficiencies: true
    }
  });

type CharacterWithRelations = Prisma.CharacterGetPayload<typeof characterWithRelations>;

interface Character {
  id: string;
  level: number;
  mainClassId: string;
  subClassSlots: string[];
  mainClass: {
    id: string;
    name: string;
  };
  proficiencies: {
    id: string;
    name: string;
    level: number;
  }[];
}

export const prestigeClassService = {
  async getAvailablePrestigeClasses(characterId: string): Promise<PrestigeClass[]> {
    const character = await prisma.character.findUnique({
      where: { id: characterId },
      include: {
        mainClass: true,
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });

    if (!character) {
      throw new Error('キャラクターが見つかりません');
    }
    
    const characterForApp = this.convertToCharacter(character);
    const matchingAccuracy = await this.calculateMatchingAccuracy(characterId);
    const availableClasses: PrestigeClass[] = [];
    
    for (const prestigeClass of Object.values(PRESTIGE_CLASSES)) {
      if (!this.checkRequirements(characterForApp, prestigeClass, matchingAccuracy)) {
        availableClasses.push(prestigeClass);
      }
    }

    return availableClasses;
  },

  async unlockPrestigeClass(characterId: string, prestigeClassId: string): Promise<Character> {
    const character = await prisma.character.findUnique({
      where: { id: characterId },
      include: {
        mainClass: true,
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });
    
    if (!character) {
      throw new Error('キャラクターが見つかりません');
    }
    
    const characterForApp = this.convertToCharacter(character);
    const matchingAccuracy = await this.calculateMatchingAccuracy(characterId);
    const prestigeClass = PRESTIGE_CLASSES[prestigeClassId as keyof typeof PRESTIGE_CLASSES];
    
    if (!prestigeClass) {
      throw new Error('プレステージクラスが見つかりません');
    }
    
    if (!this.checkRequirements(characterForApp, prestigeClass, matchingAccuracy)) {
      throw new Error('プレステージクラスの解放条件を満たしていません');
    }
    
    const updatedCharacter = await prisma.character.update({
      where: { id: characterId },
      data: {
        prestigeClassId: prestigeClassId
      },
      include: {
        mainClass: true,
        proficiencies: {
          include: {
            proficiency: true
          }
        }
      }
    });
    
    return this.convertToCharacter(updatedCharacter);
  },

  async calculateMatchingAccuracy(characterId: string): Promise<number> {
    const stats = await matchingHistoryService.analyzeMatchingAccuracy(characterId);
    return stats.accuracyRate;
  },
  
  checkRequirements(
    character: Character,
    prestigeClass: PrestigeClass,
    matchingAccuracy: number
  ): boolean {
    const { requirements } = prestigeClass;

    // レベルチェック
    if (character.level < requirements.level) {
      return false;
    }

    // メインクラスチェック
    if (character.mainClassId !== requirements.mainClass) {
      return false;
    }

    // サブクラスチェック
    const hasRequiredSubClasses = requirements.subClasses.every(subClass =>
      character.subClassSlots.includes(subClass)
    );
    if (!hasRequiredSubClasses) {
      return false;
    }

    // マッチング精度チェック
    if (matchingAccuracy < requirements.matchingAccuracy) {
      return false;
    }

    return true;
  },

  convertToCharacter(prismaCharacter: CharacterWithRelations): Character {  
    return {    
      id: prismaCharacter.id,
      level: prismaCharacter.level,
      mainClassId: prismaCharacter.mainClassId,
      subClassSlots: prismaCharacter.subClassSlots.split(','),
      mainClass: {
        id: prismaCharacter.mainClassId,
        name: prismaCharacter.mainClassId         
      },
      proficiencies: prismaCharacter.proficiencies.map(p => ({
        id: p.id,
        name: p.proficiencyId,
        level: p.level
      }))
    };
  }
};
