import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import GrowthScreen from '@/features/2_character/screens/GrowthScreen';

interface GrowthPageProps {
  params: {
    id: string;
  };
}

export default async function GrowthPage({ params }: GrowthPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <GrowthScreen characterId={params.id} />;
} 