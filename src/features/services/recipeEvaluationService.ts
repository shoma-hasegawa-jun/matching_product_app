import { prisma } from '@/lib/prisma';
import { RecipeEvaluation, EvaluationCriteria, EVALUATION_WEIGHTS, EvaluationStats, EvaluationStatistics, EvaluationRecommendations } from '@/shared/models/RecipeEvaluation';
import { SynthesisRecipe } from '@/shared/models/Synthesis';
import { Prisma } from '@prisma/client';

const recipeInclude = Prisma.validator<Prisma.SynthesisRecipeInclude>()({
  resultItem: true
});

const evaluationInclude = Prisma.validator<Prisma.RecipeEvaluationInclude>()({
  recipe: {
    include: recipeInclude
  },  
  user: true
});

export const recipeEvaluationService = {
  // レシピの評価を保存
  async saveEvaluation(userId: string, recipeId: string, criteria: Record<EvaluationCriteria, number>, comments: string): Promise<RecipeEvaluation> {
    // 全体スコアの計算
    const overallScore = Object.entries(criteria).reduce((score, [key, value]) => {
      return score + (value * EVALUATION_WEIGHTS[key as EvaluationCriteria]);
    }, 0);

    const evaluation = await prisma.recipeEvaluation.create({
      data: {
        userId,
        recipeId,
        criteria: criteria as any,
        overallScore,
        comments
      },
      include: evaluationInclude
    });

    return evaluation as unknown as RecipeEvaluation;
  },

  // レシピの評価を取得
  async getEvaluation(evaluationId: string): Promise<RecipeEvaluation | null> {
    const evaluation = await prisma.recipeEvaluation.findUnique({
      where: { id: evaluationId },
      include: evaluationInclude
    });

    return evaluation as unknown as RecipeEvaluation | null;
  },

  // レシピの評価一覧を取得
  async getRecipeEvaluations(recipeId: string): Promise<RecipeEvaluation[]> {
    const evaluations = await prisma.recipeEvaluation.findMany({
      where: { recipeId },
      include: evaluationInclude,
      orderBy: { createdAt: 'desc' }        
    });

    return evaluations as unknown as RecipeEvaluation[];
  },

  // ユーザーの評価一覧を取得
  async getUserEvaluations(userId: string): Promise<RecipeEvaluation[]> {
    const evaluations = await prisma.recipeEvaluation.findMany({
      where: { userId },
      include: evaluationInclude,
      orderBy: { createdAt: 'desc' }
    });

    return evaluations as unknown as RecipeEvaluation[];
  },

  // レシピの評価統計を取得
  async getRecipeEvaluationStats(recipeId: string): Promise<EvaluationStats> {
    const evaluations = await this.getRecipeEvaluations(recipeId);
    
    if (evaluations.length === 0) {
      return {
        averageScore: 0,
        totalEvaluations: 0,
        criteriaAverages: {
          success_rate: 0,
          cost_efficiency: 0,
          complexity: 0,
          uniqueness: 0,
          balance: 0
        },
        ratingDistribution: {}
      };
    }

    const criteriaAverages = Object.keys(EVALUATION_WEIGHTS).reduce((acc, key) => {
      const sum = evaluations.reduce((total, eval_) => total + (eval_.criteria as any)[key], 0);
      acc[key as EvaluationCriteria] = sum / evaluations.length;
      return acc;
    }, {} as Record<EvaluationCriteria, number>);

    const ratingDistribution = evaluations.reduce((acc, eval_) => {
      const score = Math.round(eval_.overallScore);
      acc[score] = (acc[score] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    return {
      averageScore: evaluations.reduce((sum, eval_) => sum + eval_.overallScore, 0) / evaluations.length,
      totalEvaluations: evaluations.length,
      criteriaAverages,
      ratingDistribution
    };
  },

  // 評価の推奨事項を生成
  async generateRecommendations(recipeId: string): Promise<EvaluationRecommendations> {
    const stats = await this.getRecipeEvaluationStats(recipeId);
    const recipe = await prisma.synthesisRecipe.findUnique({
      where: { id: recipeId },
      include: recipeInclude
    });

    if (!recipe) {
      throw new Error('レシピが見つかりません');
    }

    const improvements: EvaluationRecommendations['improvements'] = [];
    const strengths: EvaluationRecommendations['strengths'] = [];

    // 各基準の評価
    Object.entries(stats.criteriaAverages).forEach(([criteria, score]) => {
      if (score < 3) {  // 3未満は改善が必要
        improvements.push({
          criteria: criteria as EvaluationCriteria,
          description: `${criteria}の評価が低いです。改善が必要です。`,
          priority: score < 2 ? 'high' : 'medium'
        });
      } else if (score >= 4) {  // 4以上は強みとして活かせる        
        strengths.push({
          criteria: criteria as EvaluationCriteria,
          description: `${criteria}の評価が高いです。強みとして活かせます。`
        });
      }
    });

    // 全体的なフィードバック
    let overallFeedback = '';
    if (stats.averageScore >= 4) {
      overallFeedback = '全体的に評価の高いレシピです。';
    } else if (stats.averageScore >= 3) {
      overallFeedback = '平均的な評価のレシピです。いくつかの改善点があります。';
    } else {
      overallFeedback = '改善が必要なレシピです。上記の推奨事項を参考にしてください。';
    }

    return {
      improvements,
      strengths,
      overallFeedback
    };
  },

  // 評価の統計情報を取得
  async getEvaluationStatistics(recipeId: string): Promise<EvaluationStatistics> {
    const evaluations = await this.getRecipeEvaluations(recipeId);
    
    const scoreDistribution = evaluations.reduce((acc, eval_) => {
      const score = Math.round(eval_.overallScore);
      acc[score] = (acc[score] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    const criteriaAverages = Object.keys(EVALUATION_WEIGHTS).reduce((acc, key) => {
      const sum = evaluations.reduce((total, eval_) => total + (eval_.criteria as any)[key], 0);
      acc[key as EvaluationCriteria] = sum / evaluations.length;
      return acc;
    }, {} as Record<EvaluationCriteria, number>);

    const recentTrends = Object.keys(EVALUATION_WEIGHTS).reduce((acc, key) => {
      acc[key as EvaluationCriteria] = evaluations
        .slice(-5)
        .map(eval_ => (eval_.criteria as any)[key]);
      return acc;
    }, {} as Record<EvaluationCriteria, number[]>);

    return {
      totalEvaluations: evaluations.length,
      averageScore: evaluations.reduce((sum, eval_) => sum + eval_.overallScore, 0) / evaluations.length,
      scoreDistribution,
      criteriaAverages,
      recentTrends
    };
  }
}; 