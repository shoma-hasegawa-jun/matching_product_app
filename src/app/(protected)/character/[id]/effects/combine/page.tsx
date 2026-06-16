import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import EffectCombinationScreen from '@/features/2_character/screens/EffectCombinationScreen';

interface EffectCombinationPageProps {
  params: {
    id: string;
  };
}

export default async function EffectCombinationPage({ params }: EffectCombinationPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <EffectCombinationScreen characterId={params.id} />;
} 