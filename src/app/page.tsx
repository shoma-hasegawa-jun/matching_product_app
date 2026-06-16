import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/shared/components/ui/button';

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect('/character');
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold mb-8 text-center">
          AIマッチング商品アプリ
        </h1>
        <p className="text-center mb-8">
          あなたの好みに合わせて商品をマッチングします
        </p>
        <div className="flex justify-center space-x-4">
          <Link href="/sign-in">
            <Button className="px-8 py-3">
              ログイン
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button className="px-8 py-3">
              新規登録
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
