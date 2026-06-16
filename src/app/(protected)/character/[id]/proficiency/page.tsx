import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import ProficiencyScreen from '@/features/2_character/screens/ProficiencyScreen';

export default async function ProficiencyPage({
  params,
}: {
  params: { id: string };
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <ProficiencyScreen characterId={params.id} />;
} 