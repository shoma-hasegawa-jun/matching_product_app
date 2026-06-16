import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { reason } = await request.json();

    if (!reason) {
      return NextResponse.json(
        { error: '報告理由が必要です' },
        { status: 400 }
      );
    }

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

    // 報告をデータベースに保存
    const report = await prisma.reviewReport.create({
      data: {
        reviewId: params.id,
        reason,
      }
    });

    // TODO: モデレーターへの通知処理を実装

    return NextResponse.json(
      { message: 'レビューを報告しました', report },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error reporting review:', error);
    return NextResponse.json(
      { error: 'レビューの報告に失敗しました' },
      { status: 500 }
    );
  }
} 