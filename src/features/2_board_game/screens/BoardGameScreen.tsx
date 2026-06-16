"use client";

import { useEffect, useState } from 'react';
import { useGameState, Player } from '../logic/game-state';
import { GameBoard } from '../components/GameBoard';
import { toast } from 'react-hot-toast';

const INITIAL_PLAYERS: Player[] = [
  {
    id: '1',
    name: 'プレイヤー1',
    position: 0,
    diceRollsRemaining: 3,
    points: 0,
    items: [],
  },
  {
    id: '2',
    name: 'プレイヤー2',
    position: 0,
    diceRollsRemaining: 3,
    points: 0,
    items: [],
  },
];

export default function BoardGameScreen() {
  const [isInitialized, setIsInitialized] = useState(false);
  const {
    players,
    currentPlayerIndex,
    initializeGame,
    rollDice,
    movePlayer,
    endTurn,
  } = useGameState();

  useEffect(() => {
    if (!isInitialized) {
      initializeGame(INITIAL_PLAYERS);
      setIsInitialized(true);
    }
  }, [isInitialized, initializeGame]);

  const handleDiceRoll = (value: number) => {
    try {
      const currentPlayer = players[currentPlayerIndex];
      toast.success(`${currentPlayer.name}のターン: ${value}が出ました！`);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      }
    }
  };

  const handlePlayerMove = (playerId: string, newPosition: number) => {
    movePlayer(playerId, newPosition);
    const player = players.find(p => p.id === playerId);
    if (player) {
      toast.success(`${player.name}が${newPosition}マス目に移動しました！`);
    }
  };

  const handleEndTurn = () => {
    endTurn();
    const nextPlayer = players[(currentPlayerIndex + 1) % players.length];
    toast.success(`${nextPlayer.name}のターンです！`);
  };

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">ボードゲーム</h1>
        <div className="grid grid-cols-2 gap-4">
          {players.map((player) => (
            <div
              key={player.id}
              className={`p-4 rounded-lg ${
                currentPlayerIndex === players.findIndex(p => p.id === player.id)
                  ? 'bg-primary text-white'
                  : 'bg-gray-100'
              }`}
            >
              <h2 className="text-xl font-semibold">{player.name}</h2>
              <p>位置: {player.position}</p>
              <p>ポイント: {player.points}</p>
              <p>残りさいころ: {player.diceRollsRemaining}</p>
              <p>アイテム: {player.items.join(', ') || 'なし'}</p>
            </div>
          ))}
        </div>
      </div>

      <GameBoard
        players={players}
        onDiceRoll={handleDiceRoll}
        onPlayerMove={handlePlayerMove}
      />

      <div className="mt-8 flex justify-center">
        <button
          onClick={handleEndTurn}
          className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          ターン終了
        </button>
      </div>
    </div>
  );
} 