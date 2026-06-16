import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { reviewAnalysisService } from '@/features/3_product_catalog/services/reviewAnalysisService';
import { Review as PrismaReview, ReviewImage, ReviewReply } from '@prisma/client';
import { Review } from '@/features/3_product_catalog/types/review';

type ReviewWithRelations = PrismaReview & {
  images: ReviewImage[];
  replies: ReviewReply[];
};

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const reviews = await prisma.review.findMany({
      where: {
        productId: params.id,
      },
      include: {
        images: true,
        replies: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // レビューの分析を実行
    const analyzedReviews = await Promise.all(
      reviews.map(async (review: ReviewWithRelations) => {
        const reviewForAnalysis: Review = {
          id: review.id,
          userId: review.userId,
          productId: review.productId,
          rating: review.rating,
          content: review.content,
          images: review.images.map(img => ({
            url: img.url,
            description: img.description ?? undefined
          })),
          helpfulCount: review.helpfulCount,
          unhelpfulCount: review.unhelpfulCount,
          createdAt: review.createdAt,
          updatedAt: review.updatedAt
        };
        return {
          ...review,
          analysis: await reviewAnalysisService.analyzeReview(reviewForAnalysis)
        };
      })
    );

    return NextResponse.json(analyzedReviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'レビューの取得に失敗しました' },
      { status: 500 }
    );
  }
} 