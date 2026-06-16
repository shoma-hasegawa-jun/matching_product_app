"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useGameState, Player, SpecialCell } from "../logic/game-state";
import { Dice } from "./Dice";
import { PlayerToken } from "./PlayerToken";
import { GameControls } from "./GameControls";
import { SpecialCell as SpecialCellComponent } from "./SpecialCell";
import { SpecialCellModal } from "./SpecialCellModal";

interface GameBoardProps {
  players: Player[];
  onDiceRoll: (value: number) => void;
  onPlayerMove: (playerId: string, newPosition: number) => void;
}

export function GameBoard({ players, onDiceRoll, onPlayerMove }: GameBoardProps) {
  const [isRolling, setIsRolling] = useState(false);
  const [selectedCell, setSelectedCell] = useState<SpecialCell | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { specialCells, currentPlayerIndex } = useGameState();

  const handleDiceRoll = async () => {
    setIsRolling(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const value = Math.floor(Math.random() * 6) + 1;
    onDiceRoll(value);
    setIsRolling(false);
  };

  const handleCellClick = (cell: SpecialCell) => {
    setSelectedCell(cell);
    setIsModalOpen(true);
  };

  const handleModalConfirm = () => {
    if (selectedCell) {
      // 特殊マスの処理はgame-stateで行われる
      setIsModalOpen(false);
      setSelectedCell(null);
    }
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto p-4">
      <div className="grid grid-cols-5 gap-4">
        {Array.from({ length: 25 }).map((_, index) => {
          const specialCell = specialCells.find((cell) => cell.position === index);
          const isSpecialCell = !!specialCell;

          return (
            <div
              key={index}
              className="relative aspect-square bg-gray-100 rounded-lg flex items-center justify-center"
              onClick={() => isSpecialCell && handleCellClick(specialCell)}
            >
              {isSpecialCell ? (
                <SpecialCellComponent
                  cell={specialCell}
                  isActive={true}
                />
              ) : (
                <span className="text-gray-400">{index}</span>
              )}
              {players.map((player) => (
                player.position === index && (
                  <PlayerToken
                    key={player.id}
                    player={player}
                    position={index}
                  />
                )
              ))}
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center">
        <Dice isRolling={isRolling} onRoll={handleDiceRoll} />
      </div>

      <div className="mt-4">
        <GameControls
          onRoll={handleDiceRoll}
          isRolling={isRolling}
        />
      </div>

      <SpecialCellModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        cell={selectedCell!}
        onConfirm={handleModalConfirm}
      />
    </div>
  );
} 