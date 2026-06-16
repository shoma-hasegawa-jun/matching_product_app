import { prisma } from '@/lib/prisma';
import { RecipeGenerationConfig, GeneratedRecipe, RECIPE_GENERATION_STRATEGIES, RECIPE_COMPLEXITY_REWARDS, RECIPE_UNIQUENESS_EFFECTS, RECIPE_BALANCE_MODIFIERS } from '@/shared/models/RecipeGeneration';
import { Item } from '@/shared/models/Item';
import { SynthesisRecipe } from '@/shared/models/Synthesis';

export const recipeGenerationService = {
  // レシピ生成の設定を保存
  async saveGenerationConfig(userId: string, config: RecipeGenerationConfig) {
    const generation = await prisma.recipeGeneration.create({
      data: {
        userId,
        strategy: config.strategy,
        config: config as any,
        complexity: 0,
        uniqueness: 0,
        balance: 0
      }
    });

    return generation as unknown as RecipeGenerationConfig;
  },  

  // レシピ生成の設定を取得
  async getGenerationConfig(userId: string) {
    const generation = await prisma.recipeGeneration.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    return generation as unknown as RecipeGenerationConfig;
  },

  // レシピを生成
  async generateRecipe(userId: string, config: RecipeGenerationConfig): Promise<GeneratedRecipe> {
    const strategy = RECIPE_GENERATION_STRATEGIES[config.strategy];
    
    // 基本パラメータの生成
    const successRate = Math.random() * (strategy.successRateRange[1] - strategy.successRateRange[0]) + strategy.successRateRange[0];
    const effectCount = Math.floor(Math.random() * (strategy.effectCountRange[1] - strategy.effectCountRange[0] + 1)) + strategy.effectCountRange[0];
    
    // 複雑さ、一意性、バランスの計算
    const complexity = Math.floor(Math.random() * 5) + 1;
    const uniqueness = Math.floor(Math.random() * 5) + 1;
    const balance = Math.floor(Math.random() * 5) + 1;
    
    // 報酬倍率の計算
    const rewards = RECIPE_COMPLEXITY_REWARDS[complexity];
    const uniquenessEffects = RECIPE_UNIQUENESS_EFFECTS[uniqueness];
    const balanceModifiers = RECIPE_BALANCE_MODIFIERS[balance];
    
    // 最終的な成功率とコストの計算
    const finalSuccessRate = Math.min(0.95, Math.max(0.05, successRate + balanceModifiers.successRateModifier));
    const costMultiplier = strategy.costMultiplier * balanceModifiers.costModifier;
    
    // 特殊効果の発生判定
    const hasSpecialEffect = Math.random() < (strategy.specialEffectChance * uniquenessEffects.specialEffectChance);
    
    // レシピの生成
    const recipe: GeneratedRecipe = {
      id: '',
      name: `Generated Recipe ${Date.now()}`,
      description: '自動生成されたレシピ',
      requiredItems: [],
      resultItemId: '',
      resultItem: {} as Item,
      baseSuccessRate: finalSuccessRate,
      rankUpRate: 0.1,
      rankDownRate: 0.05,
      transformRate: 0.05,
      transformItemIds: [],
      requiredLevel: Math.floor(Math.random() * (config.maxLevel - config.minLevel + 1)) + config.minLevel,
      requiredProficiency: Math.floor(Math.random() * (config.maxProficiency - config.minProficiency + 1)) + config.minProficiency,
      cost: Math.floor(100 * costMultiplier),
      generationStrategy: config.strategy,
      generationConfig: config,
      complexity: complexity as number,
      uniqueness: uniqueness as number,
      balance: balance as number
    };
    
    
    // レシピの保存
    const savedRecipe = await prisma.synthesisRecipe.create({
      data: {     
        name: recipe.name,
        description: recipe.description,
        requiredItems: JSON.stringify(recipe.requiredItems),
        resultItemId: recipe.resultItemId,
        successRate: recipe.baseSuccessRate,          
        transformRate: recipe.transformRate,  
        transformItemIds: JSON.stringify(recipe.transformItemIds),        
        requiredLevel: recipe.requiredLevel,        
      }
    });
    
    recipe.id = savedRecipe.id;
    return recipe;
  },

  // レシピの評価を更新
  async updateRecipeEvaluation(recipeId: string, complexity: number, uniqueness: number, balance: number) {
    return await prisma.synthesisRecipe.update({
      where: { id: recipeId },
      data: {
        complexity,
        uniqueness,
        balance
      }
    });
  },
}; 