import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import CharacterDetailScreen from '@/features/2_character/screens/CharacterDetailScreen';

export default async function CharacterDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <CharacterDetailScreen characterId={params.id} />;
} 