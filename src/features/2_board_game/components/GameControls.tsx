"use client";

interface GameControlsProps {
  onRoll: () => void;
  isRolling: boolean;
}

export function GameControls({ onRoll, isRolling }: GameControlsProps) {
  return (
    <div className="flex gap-4">
      <button
        onClick={onRoll}
        disabled={isRolling}
        className="btn btn-primary"
      >
        {isRolling ? "サイコロを振っています..." : "サイコロを振る"}
      </button>
      <button
        className="btn btn-secondary"
        disabled={isRolling}
      >
        ゲームを終了
      </button>
    </div>
  );
} 