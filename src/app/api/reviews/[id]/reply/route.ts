import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { content } = await request.json();

    if (!content) {
      return NextResponse.json(
        { error: '返信内容が必要です' },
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

    // 返信をデータベースに保存
    const reply = await prisma.reviewReply.create({
      data: {
        reviewId: params.id,
        content,
      }
    });

    return NextResponse.json(reply, { status: 201 });
  } catch (error) {
    console.error('Error replying to review:', error);
    return NextResponse.json(
      { error: 'レビューへの返信に失敗しました' },
      { status: 500 }
    );
  }
} 