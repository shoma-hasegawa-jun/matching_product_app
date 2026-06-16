import { SwipeContainer } from '@/components/features/swipe/swipe-container';
import { SwipeAction } from '@/lib/types/swipe';

// 仮のデータ（後でAPIから取得するように変更）
const mockCards = [
  {
    id: '1',
    title: '商品1',
    description: '商品1の説明',
    imageUrl: '/images/product1.jpg',
    price: 1000,
    category: 'カテゴリ1',
    tags: ['タグ1', 'タグ2'],
  },
  {
    id: '2',
    title: '商品2',
    description: '商品2の説明',
    imageUrl: '/images/product2.jpg',
    price: 2000,
    category: 'カテゴリ2',
    tags: ['タグ3', 'タグ4'],
  },
  // 他の商品データ...
];

export default function SwipePage() {
  const handleSwipe = async (action: SwipeAction) => {
    // TODO: APIを呼び出してマッチング結果を保存
    console.log('Swipe action:', action);
  };

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">商品スワイプ</h1>
      <SwipeContainer
        cards={mockCards}
        onSwipe={handleSwipe}
      />
    </main>
  );
} 