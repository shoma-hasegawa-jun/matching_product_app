import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import ShopUpdateScreen from '@/features/2_character/screens/ShopUpdateScreen';

interface ShopUpdatePageProps {
  params: {
    id: string;
  };
}

export default async function ShopUpdatePage({ params }: ShopUpdatePageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <ShopUpdateScreen shopId={params.id} />;
} 