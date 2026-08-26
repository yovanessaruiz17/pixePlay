import { useState, useEffect, useCallback, useRef } from 'react';
import { CardItem, MemoryDifficulty } from './memory.types';
import { createMemoryDeck, checkCardsMatch, isGameCompleted } from './memory.logic';
import { calculateMemoryScore } from './memory.utils';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

export interface UseMemoryProps {
  initialDifficulty?: MemoryDifficulty;
  onVictory?: (
    difficulty: MemoryDifficulty,
    moves: number,
    mistakes: number,
    timeSecs: number,
    finalScore: number
  ) => void;
}

export function useMemory({ initialDifficulty = 'easy', onVictory }: UseMemoryProps = {}) {
  const [difficulty, setDifficulty] = useState<MemoryDifficulty>(initialDifficulty);
  const [cards, setCards] = useState<CardItem[]>(() => createMemoryDeck(initialDifficulty));
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [isComparing, setIsComparing] = useState(false);
  const [moves, setMoves] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeSecs, setTimeSecs] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isWon, setIsWon] = useState(false);

  const onVictoryRef = useRef(onVictory);
  onVictoryRef.current = onVictory;

  const compareTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Timer interval effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isTimerRunning && !isPaused && !isWon) {
      interval = setInterval(() => {
        setTimeSecs((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, isPaused, isWon]);

  // Clean up timeouts on unmount
  useEffect(() => {
    return () => {
      if (compareTimeoutRef.current) {
        clearTimeout(compareTimeoutRef.current);
      }
    };
  }, []);

  // Card Flip Handler
  const flipCard = useCallback(
    (index: number) => {
      if (isComparing || isPaused || isWon) return;

      const targetCard = cards[index];
      if (!targetCard || targetCard.status !== 'hidden') return;

      // Start timer on first interaction
      if (!isTimerRunning) {
        setIsTimerRunning(true);
      }

      soundService.playPop(520);
      vibrationService.tap();

      // Case 1: First card of pair
      if (flippedIndices.length === 0) {
        const nextCards = [...cards];
        nextCards[index] = { ...targetCard, status: 'flipped' };
        setCards(nextCards);
        setFlippedIndices([index]);
        return;
      }

      // Case 2: Second card of pair
      if (flippedIndices.length === 1) {
        const firstIndex = flippedIndices[0];
        if (firstIndex === index) return; // Ignore clicking same card

        const firstCard = cards[firstIndex];
        const nextCards = [...cards];
        nextCards[index] = { ...targetCard, status: 'flipped' };
        setCards(nextCards);

        const newMoves = moves + 1;
        setMoves(newMoves);

        const isMatch = checkCardsMatch(firstCard, targetCard);

        if (isMatch) {
          // MATCHED!
          soundService.playScore();
          vibrationService.success();

          nextCards[firstIndex] = { ...firstCard, status: 'matched' };
          nextCards[index] = { ...targetCard, status: 'matched' };
          setCards(nextCards);
          setFlippedIndices([]);

          // Check Victory
          if (isGameCompleted(nextCards)) {
            setIsWon(true);
            setIsTimerRunning(false);

            const finalScore = calculateMemoryScore(difficulty, newMoves, mistakes, timeSecs);
            if (onVictoryRef.current) {
              onVictoryRef.current(difficulty, newMoves, mistakes, timeSecs, finalScore);
            }
          }
        } else {
          // MISMATCH
          const newMistakes = mistakes + 1;
          setMistakes(newMistakes);
          setIsComparing(true);
          setFlippedIndices([firstIndex, index]);

          compareTimeoutRef.current = setTimeout(() => {
            setCards((currentCards) => {
              const reverted = [...currentCards];
              if (reverted[firstIndex] && reverted[firstIndex].status === 'flipped') {
                reverted[firstIndex] = { ...reverted[firstIndex], status: 'hidden' };
              }
              if (reverted[index] && reverted[index].status === 'flipped') {
                reverted[index] = { ...reverted[index], status: 'hidden' };
              }
              return reverted;
            });
            setFlippedIndices([]);
            setIsComparing(false);
          }, 750);
        }
      }
    },
    [cards, flippedIndices, isComparing, isPaused, isWon, isTimerRunning, moves, mistakes, difficulty, timeSecs]
  );

  // Restart Game with current or specified difficulty
  const restartGame = useCallback(
    (newDiff?: MemoryDifficulty) => {
      if (compareTimeoutRef.current) {
        clearTimeout(compareTimeoutRef.current);
      }

      const diffToUse = newDiff || difficulty;
      if (newDiff && newDiff !== difficulty) {
        setDifficulty(newDiff);
      }

      setCards(createMemoryDeck(diffToUse));
      setFlippedIndices([]);
      setIsComparing(false);
      setMoves(0);
      setMistakes(0);
      setTimeSecs(0);
      setIsTimerRunning(false);
      setIsPaused(false);
      setIsWon(false);
    },
    [difficulty]
  );

  // Toggle Pause
  const togglePause = useCallback(() => {
    if (isWon) return;
    setIsPaused((prev) => !prev);
    soundService.playClick();
    vibrationService.tap();
  }, [isWon]);

  // Current calculated score
  const currentScore = calculateMemoryScore(difficulty, moves, mistakes, timeSecs);

  // Matched pairs count
  const matchedPairs = cards.filter((c) => c.status === 'matched').length / 2;
  const totalPairs = cards.length / 2;

  return {
    difficulty,
    cards,
    flippedIndices,
    isComparing,
    moves,
    mistakes,
    timeSecs,
    isTimerRunning,
    isPaused,
    isWon,
    currentScore,
    matchedPairs,
    totalPairs,
    flipCard,
    restartGame,
    togglePause,
    setDifficulty: (diff: MemoryDifficulty) => restartGame(diff),
  };
}
