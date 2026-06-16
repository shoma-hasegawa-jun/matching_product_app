import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // レビューの存在確認
    const review = await prisma.review.findUnique({
      where: { id: params.id }
    });

    if (!review) {
      return NextResponse.json(
        { error: 'レビューが見つかりません' },
        { status: 404 }
      );
    }

    // 役立つ評価を更新
    const updatedReview = await prisma.review.update({
      where: { id: params.id },
      data: {
        helpfulCount: {
          increment: 1
        }
      }
    });

    return NextResponse.json(updatedReview, { status: 200 });
  } catch (error) {
    console.error('Error marking review as helpful:', error);
    return NextResponse.json(
      { error: 'レビューの評価に失敗しました' },
      { status: 500 }
    );
  }
} 