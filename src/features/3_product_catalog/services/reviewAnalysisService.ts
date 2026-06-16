import { Review } from '../types/review';

interface SentimentAnalysis {
  positive: number;
  negative: number;
  neutral: number;
  score: number;
}

interface QualityScore {
  score: number;
  factors: {
    length: number;
    detail: number;
    helpfulness: number;
    imageQuality: number;
  };
}

interface SpamDetection {
  isSpam: boolean;
  confidence: number;
  reasons: string[];
}

export class ReviewAnalysisService {
  private readonly MIN_REVIEW_LENGTH = 10;
  private readonly MAX_REVIEW_LENGTH = 1000;
  private readonly SPAM_THRESHOLD = 0.7;
  private readonly QUALITY_THRESHOLD = 0.6;

  // 感情分析用のキーワード
  private readonly POSITIVE_KEYWORDS = [
    '良い', '素晴らしい', '最高', 'おすすめ', '満足', '使いやすい',
    '便利', '快適', '高品質', '信頼', '安心', '丁寧', '親切'
  ];

  private readonly NEGATIVE_KEYWORDS = [
    '悪い', '最悪', '不満', '不便', '使いにくい', '不安',
    '不信', '不親切', '粗悪', '不具合', '故障', '返品'
  ];

  // スパム検出用のパターン
  private readonly SPAM_PATTERNS = [
    /(.)\1{4,}/, // 同じ文字の5回以上の繰り返し
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, // メールアドレス
    /https?:\/\/[^\s]+/, // URL
    /[0-9]{4,}/, // 4桁以上の数字
  ];

  analyzeSentiment(review: Review): SentimentAnalysis {
    const text = review.content.toLowerCase();
    let positive = 0;
    let negative = 0;
    let neutral = 0;

    // キーワードベースの感情分析
    this.POSITIVE_KEYWORDS.forEach(keyword => {
      if (text.includes(keyword)) positive++;
    });

    this.NEGATIVE_KEYWORDS.forEach(keyword => {
      if (text.includes(keyword)) negative++;
    });

    // 感情スコアの計算
    const total = positive + negative;
    const score = total > 0 ? (positive - negative) / total : 0;

    // 感情の割合を計算
    const totalKeywords = positive + negative;
    if (totalKeywords > 0) {
      positive = positive / totalKeywords;
      negative = negative / totalKeywords;
      neutral = 1 - (positive + negative);
    } else {
      neutral = 1;
    }

    return {
      positive,
      negative,
      neutral,
      score
    };
  }

  calculateQualityScore(review: Review): QualityScore {
    const factors = {
      length: this.calculateLengthScore(review.content),
      detail: this.calculateDetailScore(review),
      helpfulness: this.calculateHelpfulnessScore(review),
      imageQuality: this.calculateImageQualityScore(review)
    };

    const score = (
      factors.length * 0.3 +
      factors.detail * 0.3 +
      factors.helpfulness * 0.2 +
      factors.imageQuality * 0.2
    );

    return {
      score,
      factors
    };
  }

  private calculateLengthScore(content: string): number {
    const length = content.length;
    if (length < this.MIN_REVIEW_LENGTH) return 0.3;
    if (length > this.MAX_REVIEW_LENGTH) return 0.8;
    return 0.3 + (length - this.MIN_REVIEW_LENGTH) / (this.MAX_REVIEW_LENGTH - this.MIN_REVIEW_LENGTH) * 0.5;
  }

  private calculateDetailScore(review: Review): number {
    let score = 0;
    
    // 商品の特徴に関する記述
    if (review.content.includes('特徴') || review.content.includes('機能')) score += 0.2;
    
    // 使用感の記述
    if (review.content.includes('使い方') || review.content.includes('使用感')) score += 0.2;
    
    // 比較の記述
    if (review.content.includes('比較') || review.content.includes('違い')) score += 0.2;
    
    // 画像の有無
    if (review.images && review.images.length > 0) score += 0.2;
    
    // 評価の根拠
    if (review.content.includes('理由') || review.content.includes('なぜ')) score += 0.2;

    return Math.min(score, 1);
  }

  private calculateHelpfulnessScore(review: Review): number {
    const helpfulCount = review.helpfulCount || 0;
    const totalCount = review.helpfulCount + review.unhelpfulCount || 0;
    
    if (totalCount === 0) return 0.5;
    return helpfulCount / totalCount;
  }

  private calculateImageQualityScore(review: Review): number {
    if (!review.images || review.images.length === 0) return 0;
    
    // 画像の数に基づくスコア
    const imageCountScore = Math.min(review.images.length / 3, 1);
    
    // 画像の説明の有無
    const hasImageDescription = review.images.some(img => img.description);
    const descriptionScore = hasImageDescription ? 0.3 : 0;
    
    return Math.min(imageCountScore + descriptionScore, 1);
  }

  detectSpam(review: Review): SpamDetection {
    const reasons: string[] = [];
    let spamScore = 0;

    // パターンベースのスパム検出
    this.SPAM_PATTERNS.forEach(pattern => {
      if (pattern.test(review.content)) {
        reasons.push('不適切なパターンが検出されました');
        spamScore += 0.3;
      }
    });

    // レビューの長さチェック
    if (review.content.length < this.MIN_REVIEW_LENGTH) {
      reasons.push('レビューが短すぎます');
      spamScore += 0.2;
    }

    // 大文字の使用率チェック
    const upperCaseRatio = (review.content.match(/[A-Z]/g) || []).length / review.content.length;
    if (upperCaseRatio > 0.5) {
      reasons.push('大文字の使用率が高すぎます');
      spamScore += 0.2;
    }

    // 繰り返しパターンのチェック
    const repeatedWords = review.content.match(/(\b\w+\b)(?=.*\1)/g);
    if (repeatedWords && repeatedWords.length > 3) {
      reasons.push('同じ単語の繰り返しが多すぎます');
      spamScore += 0.2;
    }

    return {
      isSpam: spamScore >= this.SPAM_THRESHOLD,
      confidence: spamScore,
      reasons
    };
  }

  async analyzeReview(review: Review) {
    const sentiment = this.analyzeSentiment(review);
    const quality = this.calculateQualityScore(review);
    const spam = this.detectSpam(review);

    return {
      sentiment,
      quality,
      spam,
      isHighQuality: quality.score >= this.QUALITY_THRESHOLD,
      shouldModerate: spam.isSpam || quality.score < this.QUALITY_THRESHOLD
    };
  }
}

export const reviewAnalysisService = new ReviewAnalysisService(); 