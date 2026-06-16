import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import RecipeEvaluationScreen from '@/features/2_character/screens/RecipeEvaluationScreen';

interface RecipeEvaluationPageProps {
  params: {
    id: string;
  };
}

export default async function RecipeEvaluationPage({ params }: RecipeEvaluationPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <RecipeEvaluationScreen recipeId={params.id} />;
} 