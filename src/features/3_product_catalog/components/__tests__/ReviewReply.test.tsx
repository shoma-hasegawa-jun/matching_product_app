import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ReviewReply } from "../ReviewReply";

describe("ReviewReply", () => {
  const mockOnReply = jest.fn();
  const mockReplies = [
    {
      id: "1",
      userId: "user1",
      userName: "山田太郎",
      content: "返信テストです",
      createdAt: new Date("2024-03-01").toISOString(),
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("返信ボタンが表示される", () => {
    render(<ReviewReply reviewId="1" onReply={mockOnReply} />);
    expect(screen.getByText("返信")).toBeInTheDocument();
  });

  it("返信数を表示する", () => {
    render(<ReviewReply reviewId="1" onReply={mockOnReply} replies={mockReplies} />);
    expect(screen.getByText("返信 (1)")).toBeInTheDocument();
  });

  it("返信フォームが開く", () => {
    render(<ReviewReply reviewId="1" onReply={mockOnReply} />);
    fireEvent.click(screen.getByText("返信"));
    expect(screen.getByPlaceholderText("返信を入力してください")).toBeInTheDocument();
  });

  it("既存の返信が表示される", () => {
    render(<ReviewReply reviewId="1" onReply={mockOnReply} replies={mockReplies} />);
    fireEvent.click(screen.getByText("返信 (1)"));
    expect(screen.getByText("山田太郎")).toBeInTheDocument();
    expect(screen.getByText("返信テストです")).toBeInTheDocument();
  });

  it("空の返信を送信するとエラーが表示される", () => {
    render(<ReviewReply reviewId="1" onReply={mockOnReply} />);
    fireEvent.click(screen.getByText("返信"));
    fireEvent.click(screen.getByRole("button", { name: "送信" }));
    expect(screen.getByText("返信内容を入力してください")).toBeInTheDocument();
  });

  it("返信を送信できる", async () => {
    render(<ReviewReply reviewId="1" onReply={mockOnReply} />);
    fireEvent.click(screen.getByText("返信"));
    const textarea = screen.getByPlaceholderText("返信を入力してください");
    fireEvent.change(textarea, {
      target: { value: "新しい返信" },
    });
    fireEvent.click(screen.getByRole("button", { name: "送信" }));

    await waitFor(() => {
      expect(mockOnReply).toHaveBeenCalledWith("1", "新しい返信");
    });
  });

  it("キャンセルボタンでフォームが閉じる", () => {
    render(<ReviewReply reviewId="1" onReply={mockOnReply} />);
    fireEvent.click(screen.getByText("返信"));
    fireEvent.click(screen.getByRole("button", { name: "キャンセル" }));
    expect(screen.queryByPlaceholderText("返信を入力してください")).not.toBeInTheDocument();
  });

  it("返信中は送信ボタンが無効化される", () => {
    render(<ReviewReply reviewId="1" onReply={mockOnReply} />);
    fireEvent.click(screen.getByText("返信"));
    const textarea = screen.getByPlaceholderText("返信を入力してください");
    fireEvent.change(textarea, {
      target: { value: "新しい返信" },
    });
    fireEvent.click(screen.getByRole("button", { name: "送信" }));
    expect(screen.getByRole("button", { name: "送信" })).toBeDisabled();
  });

  it("返信が成功するとフォームがリセットされる", async () => {
    render(<ReviewReply reviewId="1" onReply={mockOnReply} />);
    fireEvent.click(screen.getByText("返信"));
    const textarea = screen.getByPlaceholderText("返信を入力してください");
    fireEvent.change(textarea, {
      target: { value: "新しい返信" },
    });
    fireEvent.click(screen.getByRole("button", { name: "送信" }));

    await waitFor(() => {
      expect(textarea).toHaveValue("");
    });
  });
}); 