import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import RecipeGenerationScreen from '@/features/2_character/screens/RecipeGenerationScreen';

interface RecipeGenerationPageProps {
  params: {
    id: string;
  };
}

export default async function RecipeGenerationPage({ params }: RecipeGenerationPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <RecipeGenerationScreen characterId={params.id} />;
} 