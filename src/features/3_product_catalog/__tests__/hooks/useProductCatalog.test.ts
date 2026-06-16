import { renderHook, act } from '@/test-utils'
import { useProductCatalog } from '../hooks/useProductCatalog'
import { Product } from '../types/product'

// モックデータ
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'テスト商品1',
    description: 'テスト商品1の説明',
    price: 1000,
    images: ['image1.jpg'],
    category: 'テストカテゴリ',
    rating: 4.5,
    reviewCount: 10,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    name: 'テスト商品2',
    description: 'テスト商品2の説明',
    price: 2000,
    images: ['image2.jpg'],
    category: 'テストカテゴリ',
    rating: 4.0,
    reviewCount: 5,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

// fetchのモック
global.fetch = jest.fn()

describe('useProductCatalog', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('商品一覧を正しく取得できること', async () => {
    // fetchのモック実装
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ products: mockProducts, total: 2 }),
    })

    const { result } = renderHook(() => useProductCatalog())

    // 初期状態の確認
    expect(result.current.products).toEqual([])
    expect(result.current.isLoading).toBe(true)

    // データ取得完了を待機
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    // 取得後の状態確認
    expect(result.current.products).toEqual(mockProducts)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.total).toBe(2)
  })

  it('エラー時に適切に処理されること', async () => {
    // fetchのエラーモック
    ;(global.fetch as jest.Mock).mockRejectedValueOnce(new Error('API Error'))

    const { result } = renderHook(() => useProductCatalog())

    // 初期状態の確認
    expect(result.current.products).toEqual([])
    expect(result.current.isLoading).toBe(true)

    // エラー発生を待機
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    // エラー後の状態確認
    expect(result.current.products).toEqual([])
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeTruthy()
  })

  it('フィルタリングが正しく機能すること', async () => {
    // fetchのモック実装
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ products: mockProducts, total: 2 }),
    })

    const { result } = renderHook(() => useProductCatalog())

    // データ取得完了を待機
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    // フィルター適用
    await act(async () => {
      result.current.setFilters({ minPrice: 1500 })
    })

    // フィルター適用後の状態確認
    expect(result.current.products).toHaveLength(1)
    expect(result.current.products[0].price).toBe(2000)
  })
}) 