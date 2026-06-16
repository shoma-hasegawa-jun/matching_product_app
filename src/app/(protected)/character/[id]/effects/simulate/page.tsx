import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import EffectSimulatorScreen from '@/features/2_character/screens/EffectSimulatorScreen';

interface EffectSimulatorPageProps {
  params: {
    id: string;
  };
}

export default async function EffectSimulatorPage({ params }: EffectSimulatorPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <EffectSimulatorScreen />;
} 