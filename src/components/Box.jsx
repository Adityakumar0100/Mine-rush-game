import React, { useRef } from "react";

const Box = ({ index, game, gameOver, onClick }) => {
  const bombSound = useRef(new Audio("/sounds/bomb.mp3"));
  const diamondSound = useRef(new Audio("/sounds/diamond.mp3"));

  const revealed = game?.revealed.has(index);
  const isBomb = game?.bombSet.has(index);

  const handleClick = () => {
    if (!game || revealed || gameOver) return;

    if (isBomb) {
      bombSound.current.currentTime = 0;
      bombSound.current.play();
    } else {
      diamondSound.current.currentTime = 0;
      diamondSound.current.play();
    }

    onClick(index);
  };

  const getContent = () => {
    if (!revealed && !gameOver) return "❓";
    if (gameOver && !revealed) return isBomb ? "💣" : "💎";
    return isBomb ? "💣" : "💎";
  };

  return (
    <div
      onClick={handleClick}
      className={`
        flex items-center justify-center
        aspect-square rounded-md select-none
        transition-all duration-200

        text-lg sm:text-xl md:text-2xl lg:text-3xl

        ${
          revealed || gameOver
            ? isBomb
              ? "bg-red-500 text-white"
              : "bg-green-500 text-white"
            : "bg-cyan-700 active:scale-95 sm:hover:bg-cyan-600 cursor-pointer sm:hover:scale-105 sm:hover:shadow-lg"
        }

        ${gameOver ? "cursor-not-allowed opacity-80" : ""}
      `}
    >
      <span
        className={`
          transition-all duration-300 transform
          ${
            revealed || gameOver
              ? "opacity-100 scale-100"
              : "opacity-0 scale-50"
          }
        `}
      >
        {getContent()}
      </span>
    </div>
  );
};

export default Box;