import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import EffectHistoryScreen from '@/features/2_character/screens/EffectHistoryScreen';

interface EffectHistoryPageProps {
  params: {
    id: string;
  };
}

export default async function EffectHistoryPage({ params }: EffectHistoryPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <EffectHistoryScreen characterId={params.id} />;
} 