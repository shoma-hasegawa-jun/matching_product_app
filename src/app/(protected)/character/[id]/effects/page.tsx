import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { ItemEffectScreen } from '@/features/2_character/screens/ItemEffectScreen';

export default async function ItemEffectPage({
  params
}: {
  params: { id: string };
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <ItemEffectScreen characterId={params.id} />;
} 