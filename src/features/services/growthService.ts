import { prisma } from '@/lib/prisma';
import { GrowthStage, GROWTH_STAGES } from '@/shared/models/Growth';
import { proficiencyService } from './proficiencyService';

export const growthService = {
  async getCharacterGrowthStage(characterId: string): Promise<GrowthStage> {
    const character = await prisma.character.findUnique({
      where: { id: characterId },
      include: {
        proficiencies: true
      }
    });

    if (!character) {
      throw new Error('キャラクターが見つかりません');
    }

    // 現在の成長段階を判定
    const currentStage = GROWTH_STAGES.find(stage => {
      const meetsLevelRequirement = character.level >= stage.requirements.level;
      const meetsExperienceRequirement = character.experience >= stage.requirements.experience;
      
      const meetsProficiencyRequirements = stage.requirements.proficiencies.every(req => {
        const proficiency = character.proficiencies.find((p: any) => {
          // If proficiency relation is included, access subCategory and value from the joined object
          if (p.proficiency && p.proficiency.subCategory) {
            return p.proficiency.subCategory === req.type;
          }
          // fallback if subCategory is directly on p
          return p.subCategory === req.type;
        });
        const proficiencyValue = proficiency
          ? (proficiency.level ?? 0)
          : 0;
        return proficiencyValue >= req.level;
      });

      return meetsLevelRequirement && meetsExperienceRequirement && meetsProficiencyRequirements;
    });

    return currentStage || GROWTH_STAGES[0];
  },

  async getNextGrowthStage(characterId: string): Promise<GrowthStage | null> {
    const currentStage = await this.getCharacterGrowthStage(characterId);
    const currentIndex = GROWTH_STAGES.findIndex(stage => stage.id === currentStage.id);
    
    if (currentIndex === -1 || currentIndex === GROWTH_STAGES.length - 1) {
      return null;
    }

    return GROWTH_STAGES[currentIndex + 1];
  },

  async getGrowthProgress(characterId: string): Promise<{
    currentStage: GrowthStage;
    nextStage: GrowthStage | null;
    progress: {
      level: number;
      experience: number;
      proficiencies: {
        type: string;
        current: number;
        required: number;
      }[];
    };
  }> {
    const character = await prisma.character.findUnique({
      where: { id: characterId },
      include: {
        proficiencies: true
      }
    });

    if (!character) {
      throw new Error('キャラクターが見つかりません');
    }

    const currentStage = await this.getCharacterGrowthStage(characterId);
    const nextStage = await this.getNextGrowthStage(characterId);

    const progress = {
      level: character.level,
      experience: character.experience,
      proficiencies: nextStage ? nextStage.requirements.proficiencies.map(req => {
        const proficiency = character.proficiencies.find((p: any) => {
          // If proficiency relation is included, access subCategory from the joined object
          if (p.proficiency && p.proficiency.subCategory) {
            return p.proficiency.subCategory === req.type;
          }
          // fallback if subCategory is directly on p
          return p.subCategory === req.type;
        });
        return {
          type: req.type,
          current: proficiency ? (proficiency.level ?? 0) : 0,
          required: req.level
        };
      }) : []
    };

    return {
      currentStage,
      nextStage,
      progress
    };
  },

  async applyGrowthRewards(characterId: string, stage: GrowthStage): Promise<void> {
    const character = await prisma.character.findUnique({
      where: { id: characterId }
    });

    if (!character) {
      throw new Error('キャラクターが見つかりません');
    }

    // 経験値の付与
    await prisma.character.update({
      where: { id: characterId },
      data: {
        experience: character.experience + stage.rewards.experience
      }
    });

    // 熟練度の付与
    for (const proficiencyExp of stage.rewards.proficiencyExperience) {
      await proficiencyService.addProficiencyExperience(
        characterId,
        proficiencyExp.type,
        proficiencyExp.amount
      );
    }

    // アイテムの付与（実装予定）
    if (stage.rewards.items) {
      // TODO: アイテムシステムの実装後に追加
    }
  }
}; 