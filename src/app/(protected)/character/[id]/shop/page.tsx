import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { ShopScreen } from '@/features/2_character/screens/ShopScreen';

export default async function ShopPage({
  params
}: {
  params: { id: string };
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <ShopScreen characterId={params.id} />;
} 