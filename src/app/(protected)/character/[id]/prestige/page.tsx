import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import PrestigeClassSelectionScreen from '@/features/2_character/screens/PrestigeClassSelectionScreen';

export default async function PrestigeClassSelectionPage({
  params,
}: {
  params: { id: string };
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <PrestigeClassSelectionScreen characterId={params.id} />;
} 