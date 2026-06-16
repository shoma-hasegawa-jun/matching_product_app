import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import CharacterListScreen from '@/features/2_character/screens/CharacterListScreen';

export default async function CharacterListPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <CharacterListScreen />;
} 