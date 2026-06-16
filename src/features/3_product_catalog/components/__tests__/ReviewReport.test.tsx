import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ReviewReport } from "../ReviewReport";

describe("ReviewReport", () => {
  const mockOnReport = jest.fn();

  beforeEach(() => {
    mockOnReport.mockClear();
  });

  it("報告ボタンが表示される", () => {
    render(<ReviewReport reviewId="1" onReport={mockOnReport} />);
    expect(screen.getByText("報告")).toBeInTheDocument();
  });

  it("報告モーダルが開く", () => {
    render(<ReviewReport reviewId="1" onReport={mockOnReport} />);
    fireEvent.click(screen.getByText("報告"));
    expect(screen.getByText("レビューを報告")).toBeInTheDocument();
  });

  it("報告理由を選択せずに送信するとエラーが表示される", async () => {
    render(<ReviewReport reviewId="1" onReport={mockOnReport} />);
    fireEvent.click(screen.getByText("報告"));
    fireEvent.click(screen.getByText("報告する"));
    expect(screen.getByText("報告理由を選択してください")).toBeInTheDocument();
  });

  it("報告理由を選択して送信できる", async () => {
    render(<ReviewReport reviewId="1" onReport={mockOnReport} />);
    fireEvent.click(screen.getByText("報告"));
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "不適切な内容" },
    });
    fireEvent.click(screen.getByText("報告する"));

    await waitFor(() => {
      expect(mockOnReport).toHaveBeenCalledWith("1", "不適切な内容");
    });
  });

  it("その他の理由を選択した場合、詳細な理由を入力できる", () => {
    render(<ReviewReport reviewId="1" onReport={mockOnReport} />);
    fireEvent.click(screen.getByText("報告"));
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "その他" },
    });
    expect(screen.getByPlaceholderText("報告理由の詳細を入力してください")).toBeInTheDocument();
  });

  it("その他の理由で詳細を入力して送信できる", async () => {
    render(<ReviewReport reviewId="1" onReport={mockOnReport} />);
    fireEvent.click(screen.getByText("報告"));
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "その他" },
    });
    fireEvent.change(screen.getByPlaceholderText("報告理由の詳細を入力してください"), {
      target: { value: "カスタム理由" },
    });
    fireEvent.click(screen.getByText("報告する"));

    await waitFor(() => {
      expect(mockOnReport).toHaveBeenCalledWith("1", "カスタム理由");
    });
  });

  it("キャンセルボタンでモーダルが閉じる", () => {
    render(<ReviewReport reviewId="1" onReport={mockOnReport} />);
    fireEvent.click(screen.getByText("報告"));
    fireEvent.click(screen.getByText("キャンセル"));
    expect(screen.queryByText("レビューを報告")).not.toBeInTheDocument();
  });

  it("報告中は送信ボタンが無効化される", async () => {
    mockOnReport.mockImplementation(() => new Promise((resolve) => setTimeout(resolve, 100)));
    render(<ReviewReport reviewId="1" onReport={mockOnReport} />);
    fireEvent.click(screen.getByText("報告"));
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "不適切な内容" },
    });
    fireEvent.click(screen.getByText("報告する"));
    expect(screen.getByText("送信中...")).toBeInTheDocument();
    expect(screen.getByText("送信中...")).toBeDisabled();
  });
}); 