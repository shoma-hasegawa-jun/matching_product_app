import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import InventoryManagementScreen from '@/features/2_character/screens/InventoryManagementScreen';

export default async function InventoryPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <InventoryManagementScreen />;
} 