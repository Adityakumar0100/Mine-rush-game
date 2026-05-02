import { useState, useEffect } from "react";
import "./App.css";
import Box from "./components/Box";
import { createGame, revealTile, getMultiplier } from "./gameEngine";

import bgImage from "./assets/bg.jpg";

function App() {
  const totalTiles = 25;

  const [game, setGame] = useState(null);
  const [bombCount, setBombCount] = useState(3);

  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const [initialAmount, setInitialAmount] = useState(null);
  const [currentAmount, setCurrentAmount] = useState(0);
  const [finalAmount, setFinalAmount] = useState(0);

  const [leaderboard, setLeaderboard] = useState([]);

  const hasAmount = initialAmount && initialAmount > 0;

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("leaderboard")) || [];
    setLeaderboard(data);
  }, []);

  const saveToLeaderboard = (score) => {
    const existing = JSON.parse(localStorage.getItem("leaderboard")) || [];

    const updated = [
      ...existing,
      { score, date: new Date().toLocaleString() },
    ]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    localStorage.setItem("leaderboard", JSON.stringify(updated));
    setLeaderboard(updated);
  };

  const handleStartGame = () => {
    if (!initialAmount || initialAmount <= 0) return;

    const newGame = createGame(totalTiles, bombCount);

    setGame(newGame);
    setGameStarted(true);
    setGameOver(false);

    setCurrentAmount(initialAmount);
    setFinalAmount(initialAmount);
  };

  const handleTileClick = (index) => {
    if (!game || gameOver) return;

    const result = revealTile(game, index);
    setGame({ ...game });

    if (result.status === "bomb") {
      setGameOver(true);
      saveToLeaderboard(finalAmount);
      setCurrentAmount(0);
    } else {
      const multiplier = getMultiplier(game);
      const updatedAmount = Math.floor(initialAmount * multiplier);

      setCurrentAmount(updatedAmount);
      setFinalAmount(updatedAmount);
    }
  };

  const handleCashout = () => {
    if (gameOver) return;

    setGameOver(true);
    saveToLeaderboard(finalAmount);
  };

  const handleRestart = () => {
    setGame(null);
    setGameStarted(false);
    setGameOver(false);
    setInitialAmount(null);
    setCurrentAmount(0);
    setFinalAmount(0);
  };

  return (
    <div
      className="w-screen min-h-screen flex flex-col items-center justify-center px-3 py-6 md:p-6 overflow-y-auto"
      style={
        !gameStarted
          ? {
              backgroundImage: `radial-gradient(circle at center, rgba(0,0,0,0.5), rgba(0,0,0,0.9)), url(${bgImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : {
              background:
                "linear-gradient(to bottom right, #dbeafe, #ffffff, #bfdbfe)",
            }
      }
    >
      {/* Title */}
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-yellow-500 mb-6 text-center">
        💣 MineRush
      </h1>

      {/* START SCREEN */}
      {!gameStarted ? (
        <div
          className={`bg-white/90 backdrop-blur-md shadow-lg rounded-xl w-full max-w-sm flex flex-col gap-4 transition-all duration-300
          ${hasAmount ? "p-7 scale-105" : "p-5 sm:p-6"}`}
        >
          <input
            type="number"
            placeholder="Enter starting amount"
            value={initialAmount || ""}
            onChange={(e) => setInitialAmount(Number(e.target.value))}
            className="border px-4 py-3 rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          <select
            value={bombCount}
            onChange={(e) => setBombCount(Number(e.target.value))}
            className="border px-3 py-3 rounded-lg text-sm sm:text-base"
          >
            <option value={1}>Easy (1 bomb)</option>
            <option value={3}>Medium (3 bombs)</option>
            <option value={5}>Hard (5 bombs)</option>
            <option value={10}>Extreme (10 bombs)</option>
          </select>

          <button
            onClick={handleStartGame}
            className="bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
          >
            🚀 Start Game
          </button>
        </div>
      ) : (
        <>
          {/* Current Amount */}
          <div className="mb-4 text-lg sm:text-xl font-semibold text-gray-700 text-center">
            💰 Current:{" "}
            <span className="text-green-600 font-bold">
              {currentAmount}
            </span>
          </div>

          {/* GRID */}
          <div className="grid grid-cols-5 gap-3 sm:gap-3 md:gap-4 w-full max-w-md sm:max-w-lg">
            {Array.from({ length: totalTiles }).map((_, index) => (
              <div
                key={index}
                className="w-full aspect-square min-h-[60px] sm:min-h-[70px] md:min-h-[80px]"
              >
                <Box
                  index={index}
                  game={game}
                  gameOver={gameOver}
                  onClick={handleTileClick}
                />
              </div>
            ))}
          </div>

          {/* CASH OUT */}
          {!gameOver && (
            <button
              onClick={handleCashout}
              className="bg-green-600 text-white px-6 py-3 rounded-lg mt-4 hover:bg-green-700 transition"
            >
              💸 Cash Out
            </button>
          )}

          {/* GAME OVER */}
          {gameOver && (
            <div className="mt-6 text-center">
              <h2 className="text-xl sm:text-2xl font-bold text-red-600">
                Game Over
              </h2>
              <p className="text-base sm:text-lg mt-2">
                Final Amount: 💰 {finalAmount}
              </p>

              <button
                onClick={handleRestart}
                className="bg-purple-600 text-white px-6 py-3 rounded-lg mt-4"
              >
                🔄 Play Again
              </button>
            </div>
          )}

          {/* LEADERBOARD */}
          <div className="mt-8 w-full max-w-md">
            <h2 className="text-lg sm:text-xl font-bold mb-2 text-center">
              🏆 Leaderboard
            </h2>

            <div className="bg-white shadow rounded p-4 max-h-60 overflow-y-auto">
              {leaderboard.length === 0 ? (
                <p className="text-center text-sm">No scores yet</p>
              ) : (
                leaderboard.map((entry, index) => (
                  <div
                    key={index}
                    className="flex justify-between border-b py-1 text-xs sm:text-sm"
                  >
                    <span>#{index + 1}</span>
                    <span>💰 {entry.score}</span>
                    <span className="text-gray-500">
                      {entry.date}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;