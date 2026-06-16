import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import CharacterCreationScreen from '@/features/2_character/screens/CharacterCreationScreen';

export default async function CharacterCreationPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <CharacterCreationScreen />;
} 