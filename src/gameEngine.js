// src/gameEngine.js

export function createGame(totalTiles, bombCount) {
  const bombSet = new Set();

  while (bombSet.size < bombCount) {
    bombSet.add(Math.floor(Math.random() * totalTiles));
  }

  return {
    totalTiles,
    bombCount,
    bombSet,
    revealed: new Set(),
    step: 0,
  };
}

export function getNextSafeProbability(game) {
  const remainingTiles = game.totalTiles - game.revealed.size;
  const safeRemaining =
    game.totalTiles - game.bombCount - game.step;

  return safeRemaining / remainingTiles;
}

export function getMultiplier(game, houseEdge = 0.03) {
  let multiplier = 1;

  for (let i = 0; i < game.step; i++) {
    const remainingTiles = game.totalTiles - i;
    const safeRemaining =
      game.totalTiles - game.bombCount - i;

    const prob = safeRemaining / remainingTiles;
    multiplier *= 1 / prob;
  }

  return multiplier * (1 - houseEdge);
}

export function revealTile(game, index) {
  if (game.revealed.has(index)) {
    return { status: "already" };
  }

  game.revealed.add(index);

  if (game.bombSet.has(index)) {
    return { status: "bomb" };
  }

  game.step += 1;

  return {
    status: "safe",
    multiplier: getMultiplier(game),
    probability: getNextSafeProbability(game),
  };
}