import { describe, expect, it } from 'vitest';
import { FIXED_LEVELS, getFixedLevel } from '../src/core/levelsData.js';
import {
  computeAllCandidates,
  countSolutions,
  generatePuzzleForStar,
  getValidCandidates,
  isBoardSolved,
} from '../src/core/sudokuEngine.js';
import { createGameStore, computeGameProgress, STORAGE_KEY } from '../src/store/gameStore.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
  };
}

describe('Fixed 45 levels verification', () => {
  it('contains 5 stars x 9 levels, each with a strict unique solution', () => {
    const avgCluesByStar = {};

    for (let star = 1; star <= 5; star++) {
      const list = FIXED_LEVELS[star];
      expect(list).toHaveLength(9);
      let totalClues = 0;

      for (let level = 1; level <= 9; level++) {
        const item = getFixedLevel(star, level);
        expect(item).not.toBeNull();
        expect(item.givens).toHaveLength(9);
        expect(item.solution).toHaveLength(9);
        expect(isBoardSolved(item.solution)).toBe(true);

        let clues = 0;
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            const g = item.givens[r][c];
            if (g !== 0) {
              clues++;
              expect(g).toBe(item.solution[r][c]);
            }
          }
        }
        totalClues += clues;
        expect(countSolutions(item.givens, 2)).toBe(1);
      }

      avgCluesByStar[star] = totalClues / 9;
    }

    // Difficulty strictly increases (fewer clues) from 1-star to 5-star
    expect(avgCluesByStar[1]).toBeGreaterThan(avgCluesByStar[2]);
    expect(avgCluesByStar[2]).toBeGreaterThan(avgCluesByStar[3]);
    expect(avgCluesByStar[3]).toBeGreaterThan(avgCluesByStar[4]);
    expect(avgCluesByStar[4]).toBeGreaterThan(avgCluesByStar[5]);
  });
});

describe('Sudoku engine helpers and random generator', () => {
  it('generates valid unique-solution random puzzles for stars 1..5', () => {
    for (let star = 1; star <= 5; star++) {
      const generated = generatePuzzleForStar(star);
      expect(generated.star).toBe(star);
      expect(isBoardSolved(generated.solution)).toBe(true);
      expect(countSolutions(generated.givens, 2)).toBe(1);
    }
  });

  it('computes valid candidates accurately for unconfirmed cells', () => {
    const level1 = getFixedLevel(1, 1);
    const allCands = computeAllCandidates(level1.givens);

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (level1.givens[r][c] !== 0) {
          expect(allCands[r][c]).toEqual([]);
        } else {
          const validSet = getValidCandidates(level1.givens, r, c);
          expect(allCands[r][c]).toEqual(Array.from(validSet));
          // True solution digit must always be a valid candidate on an uncorrupted board
          expect(validSet.has(level1.solution[r][c])).toBe(true);
        }
      }
    }
  });
});

describe('Game store progression & localStorage persistence', () => {
  it('enforces sequential level unlocking and unlocks random + next star after 9 levels', async () => {
    const storage = createMemoryStorage();
    const store = createGameStore(storage);

    expect(store.isLevelUnlocked(1, 1)).toBe(true);
    expect(store.isLevelUnlocked(1, 2)).toBe(false);
    expect(store.isLevelUnlocked(2, 1)).toBe(false);
    expect(store.isRandomUnlocked(1)).toBe(false);

    // Cannot start locked level or locked random level
    expect(store.startFixedLevel(1, 2)).toBeNull();
    expect(await store.startRandomLevel(1)).toBeNull();

    // Complete levels 1..8 of star 1
    for (let lvl = 1; lvl <= 8; lvl++) {
      const started = store.startFixedLevel(1, lvl);
      expect(started).not.toBeNull();
      const res = store.completeActiveGame(100 + lvl);
      expect(res.isNewBest).toBe(true);
      expect(store.isLevelCompleted(1, lvl)).toBe(true);
      expect(store.isLevelUnlocked(1, lvl + 1)).toBe(true);
      expect(store.isRandomUnlocked(1)).toBe(false);
      expect(store.isLevelUnlocked(2, 1)).toBe(false);
    }

    // Complete level 9 of star 1 -> unlocks star 1 random and star 2 level 1
    store.startFixedLevel(1, 9);
    const res9 = store.completeActiveGame(180);
    expect(res9.unlockedRandom).toBe(true);
    expect(res9.unlockedNextStar).toBe(2);
    expect(store.isRandomUnlocked(1)).toBe(true);
    expect(store.isLevelUnlocked(2, 1)).toBe(true);

    // Now star 1 random game can be started and completed
    const randomGame = await store.startRandomLevel(1);
    expect(randomGame).not.toBeNull();
    expect(randomGame.mode).toBe('random');
    store.completeActiveGame(210);
    expect(store.state.randomStats[1].completed).toBe(1);
    expect(store.state.randomStats[1].bestTime).toBe(210);

    // Reload from localStorage
    const reloaded = createGameStore(storage);
    expect(reloaded.isRandomUnlocked(1)).toBe(true);
    expect(reloaded.isLevelUnlocked(2, 1)).toBe(true);
    expect(reloaded.state.progress[1].bestTimes[1]).toBe(101);
  });

  it('persists hueRotate setting and activeGame state across reloads', () => {
    const storage = createMemoryStorage();
    const store = createGameStore(storage);

    store.setHueRotate(195);
    const active = store.startFixedLevel(1, 1);
    const nextValues = active.values.map((r) => r.slice());
    // Fill first empty cell with solution value
    let target = null;
    for (let r = 0; r < 9 && !target; r++) {
      for (let c = 0; c < 9 && !target; c++) {
        if (active.givens[r][c] === 0) target = [r, c];
      }
    }
    nextValues[target[0]][target[1]] = active.solution[target[0]][target[1]];
    const nextNotes = active.notes.map((row) => row.map((cell) => [...cell]));
    store.saveActiveGameState(nextValues, nextNotes, 42);

    expect(storage.getItem(STORAGE_KEY)).toBeTruthy();

    const reloaded = createGameStore(storage);
    expect(reloaded.state.settings.hueRotate).toBe(195);
    expect(reloaded.state.activeGame).not.toBeNull();
    expect(reloaded.state.activeGame.elapsedSeconds).toBe(42);
    expect(reloaded.state.activeGame.values[target[0]][target[1]]).toBe(
      active.solution[target[0]][target[1]]
    );
    expect(computeGameProgress(reloaded.state.activeGame)).toBeGreaterThan(0);
  });
});
