import { render, screen } from "@testing-library/react";
import { ReviewAnalysis } from "../ReviewAnalysis";
import { Review } from "@/shared/models/Review";

const mockReviews: Review[] = [
  {
    id: "1",
    productId: "1",
    userId: "user1",
    userName: "山田太郎",
    rating: 5,
    title: "とても良い商品です",
    content: "期待以上の品質で満足しています。最高の商品です。",
    images: ["/images/review1.jpg"],
    createdAt: new Date("2024-03-01").toISOString(),
    updatedAt: new Date("2024-03-01").toISOString(),
    helpfulCount: 10,
    isVerifiedPurchase: true,
  },
  {
    id: "2",
    productId: "1",
    userId: "user2",
    userName: "鈴木花子",
    rating: 3,
    title: "普通の商品です",
    content: "期待したほどではありません。改善の余地があります。",
    images: [],
    createdAt: new Date("2024-03-02").toISOString(),
    updatedAt: new Date("2024-03-02").toISOString(),
    helpfulCount: 5,
    isVerifiedPurchase: true,
  },
  {
    id: "3",
    productId: "1",
    userId: "user3",
    userName: "佐藤次郎",
    rating: 1,
    title: "最悪の商品です",
    content: "買って後悔しました。返品したいです。",
    images: ["/images/review3.jpg"],
    createdAt: new Date("2024-03-03").toISOString(),
    updatedAt: new Date("2024-03-03").toISOString(),
    helpfulCount: 2,
    isVerifiedPurchase: true,
  },
];

describe("ReviewAnalysis", () => {
  it("レビュー分析の基本情報が正しく表示される", () => {
    render(<ReviewAnalysis reviews={mockReviews} />);

    // 総レビュー数
    expect(screen.getByText("総レビュー数")).toBeInTheDocument();
    expect(screen.getByText("3件")).toBeInTheDocument();

    // 平均評価
    expect(screen.getByText("平均評価")).toBeInTheDocument();
    expect(screen.getByText("3.0")).toBeInTheDocument();

    // 画像付きレビュー
    expect(screen.getByText("画像付きレビュー")).toBeInTheDocument();
    expect(screen.getByText("2件")).toBeInTheDocument();
  });

  it("評価分布が正しく表示される", () => {
    render(<ReviewAnalysis reviews={mockReviews} />);

    // 評価分布のタイトル
    expect(screen.getByText("評価分布")).toBeInTheDocument();

    // 各評価の数
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("感情分析が正しく表示される", () => {
    render(<ReviewAnalysis reviews={mockReviews} />);

    // 感情分析のタイトル
    expect(screen.getByText("感情分析")).toBeInTheDocument();

    // ポジティブ、ネガティブ、ニュートラルの数
    expect(screen.getByText("ポジティブ")).toBeInTheDocument();
    expect(screen.getByText("ネガティブ")).toBeInTheDocument();
    expect(screen.getByText("ニュートラル")).toBeInTheDocument();
  });

  it("キーワード分析が正しく表示される", () => {
    render(<ReviewAnalysis reviews={mockReviews} />);

    // キーワード分析のタイトル
    expect(screen.getByText("よく使われる言葉")).toBeInTheDocument();

    // キーワードの表示
    expect(screen.getByText("商品")).toBeInTheDocument();
    expect(screen.getByText("期待")).toBeInTheDocument();
  });

  it("レビューが空の場合でも正しく表示される", () => {
    render(<ReviewAnalysis reviews={[]} />);

    // 総レビュー数
    expect(screen.getByText("総レビュー数")).toBeInTheDocument();
    expect(screen.getByText("0件")).toBeInTheDocument();

    // 平均評価
    expect(screen.getByText("平均評価")).toBeInTheDocument();
    expect(screen.getByText("0.0")).toBeInTheDocument();

    // 画像付きレビュー
    expect(screen.getByText("画像付きレビュー")).toBeInTheDocument();
    expect(screen.getByText("0件")).toBeInTheDocument();
  });

  it("レビューがある場合に正しく表示される", () => {
    render(<ReviewAnalysis reviews={mockReviews} />);
    expect(screen.getByText("レビュー分析")).toBeInTheDocument();
    expect(screen.getByText("評価分布")).toBeInTheDocument();
    expect(screen.getByText("総レビュー数")).toBeInTheDocument();
    expect(screen.getByText("2件")).toBeInTheDocument();
    expect(screen.getByText("平均評価")).toBeInTheDocument();
    expect(screen.getByText("4.5")).toBeInTheDocument();
  });
}); 