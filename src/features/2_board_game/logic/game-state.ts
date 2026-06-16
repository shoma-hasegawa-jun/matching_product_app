import { create } from 'zustand';

export type Player = {
  id: string;
  name: string;
  position: number;
  diceRollsRemaining: number;
  points: number;
  items: string[];
};

export type SpecialCell = {
  type: 'shop' | 'quest' | 'event' | 'bonus';
  position: number;
  description: string;
};

export type GameState = {
  players: Player[];
  currentPlayerIndex: number;
  specialCells: SpecialCell[];
  isGameOver: boolean;
  winner: Player | null;
};

const MAX_DICE_ROLLS_PER_AREA = 3;

const SPECIAL_CELLS: SpecialCell[] = [
  {
    type: 'shop',
    position: 5,
    description: 'ショップでアイテムを購入できます',
  },
  {
    type: 'quest',
    position: 10,
    description: 'クエストに挑戦して報酬を獲得できます',
  },
  {
    type: 'event',
    position: 15,
    description: 'ランダムなイベントが発生します',
  },
  {
    type: 'bonus',
    position: 20,
    description: 'ボーナスポイントを獲得できます',
  },
];

export const useGameState = create<GameState & {
  initializeGame: (players: Player[]) => void;
  rollDice: () => number;
  movePlayer: (playerId: string, newPosition: number) => void;
  handleSpecialCell: (playerId: string, cellType: SpecialCell['type']) => void;
  endTurn: () => void;
}>((set, get) => ({
  players: [],
  currentPlayerIndex: 0,
  specialCells: SPECIAL_CELLS,
  isGameOver: false,
  winner: null,

  initializeGame: (players) => {
    set({
      players: players.map(player => ({
        ...player,
        diceRollsRemaining: MAX_DICE_ROLLS_PER_AREA,
        points: 0,
        items: [],
      })),
      currentPlayerIndex: 0,
      isGameOver: false,
      winner: null,
    });
  },

  rollDice: () => {
    const { players, currentPlayerIndex } = get();
    const currentPlayer = players[currentPlayerIndex];

    if (currentPlayer.diceRollsRemaining <= 0) {
      throw new Error('このエリアでのさいころの使用回数が上限に達しました');
    }

    const roll = Math.floor(Math.random() * 6) + 1;
    set({
      players: players.map((player, index) =>
        index === currentPlayerIndex
          ? { ...player, diceRollsRemaining: player.diceRollsRemaining - 1 }
          : player
      ),
    });

    return roll;
  },

  movePlayer: (playerId, newPosition) => {
    const { players, specialCells } = get();
    const updatedPlayers = players.map(player =>
      player.id === playerId ? { ...player, position: newPosition } : player
    );

    // 特殊マスの処理
    const specialCell = specialCells.find(cell => cell.position === newPosition);
    if (specialCell) {
      get().handleSpecialCell(playerId, specialCell.type);
    }

    set({ players: updatedPlayers });
  },

  handleSpecialCell: (playerId, cellType) => {
    const { players } = get();
    const playerIndex = players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) return;

    const player = players[playerIndex];
    let updatedPlayer = { ...player };

    switch (cellType) {
      case 'shop':
        // ショップの処理（後で実装）
        break;
      case 'quest':
        // クエストの処理（後で実装）
        break;
      case 'event':
        // ランダムイベントの処理（後で実装）
        const eventPoints = Math.floor(Math.random() * 10) + 1;
        updatedPlayer.points += eventPoints;
        break;
      case 'bonus':
        // ボーナスの処理
        updatedPlayer.points += 20;
        break;
    }

    set({
      players: players.map((p, index) =>
        index === playerIndex ? updatedPlayer : p
      ),
    });
  },

  endTurn: () => {
    const { players, currentPlayerIndex } = get();
    const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;

    // 次のプレイヤーのさいころの使用回数をリセット
    set({
      players: players.map((player, index) =>
        index === nextPlayerIndex
          ? { ...player, diceRollsRemaining: MAX_DICE_ROLLS_PER_AREA }
          : player
      ),
      currentPlayerIndex: nextPlayerIndex,
    });
  },
})); 