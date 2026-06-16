import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { BoardGameScreen } from '@/features/2_board_game';

export default async function BoardGamePage() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <BoardGameScreen />;
} 