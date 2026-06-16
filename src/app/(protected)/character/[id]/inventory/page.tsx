import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import InventoryScreen from '@/features/2_character/screens/InventoryScreen';

interface InventoryPageProps {
  params: {
    id: string;
  };
}

export default async function InventoryPage({ params }: InventoryPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <InventoryScreen characterId={params.id} />;
} 