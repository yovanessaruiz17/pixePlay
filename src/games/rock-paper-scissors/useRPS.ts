import { useState, useCallback, useRef } from 'react';
import {
  RPSChoice,
  RPSGameMode,
  RPSRoundResult,
  RPSRoundHistory,
  GamePhase,
} from './rps.types';
import {
  determineWinner,
  generateCpuChoice,
  isTargetWinsReached,
  calculateRPSScore,
} from './rps.logic';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

export interface UseRPSProps {
  onSeriesFinish?: (
    winner: 'player' | 'cpu',
    mode: RPSGameMode,
    playerScore: number,
    cpuScore: number,
    bestStreak: number,
    finalScore: number
  ) => void;
}

export function useRPS({ onSeriesFinish }: UseRPSProps = {}) {
  const [mode, setMode] = useState<RPSGameMode>('bo3');
  const [phase, setPhase] = useState<GamePhase>('selection');
  const [playerChoice, setPlayerChoice] = useState<RPSChoice | null>(null);
  const [cpuChoice, setCpuChoice] = useState<RPSChoice | null>(null);
  const [roundResult, setRoundResult] = useState<RPSRoundResult | null>(null);
  const [playerScore, setPlayerScore] = useState(0);
  const [cpuScore, setCpuScore] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [currentRound, setCurrentRound] = useState(1);
  const [history, setHistory] = useState<RPSRoundHistory[]>([]);
  const [isSeriesOver, setIsSeriesOver] = useState(false);
  const [seriesWinner, setSeriesWinner] = useState<'player' | 'cpu' | null>(null);

  const onSeriesFinishRef = useRef(onSeriesFinish);
  onSeriesFinishRef.current = onSeriesFinish;

  // Make human selection
  const selectChoice = useCallback(
    (choice: RPSChoice) => {
      if (phase !== 'selection' || isSeriesOver) return;

      soundService.playClick();
      vibrationService.tap();

      setPlayerChoice(choice);
      setPhase('revealing');

      // Past player choices for CPU pattern analysis
      const recentPlayerChoices = history.map((h) => h.playerChoice);

      // Reveal animation delay (650ms)
      setTimeout(() => {
        const cpuMove = generateCpuChoice(recentPlayerChoices, currentStreak);
        const result = determineWinner(choice, cpuMove);

        setCpuChoice(cpuMove);
        setRoundResult(result);
        setPhase('result');

        let nextPlayerScore = playerScore;
        let nextCpuScore = cpuScore;
        let nextStreak = currentStreak;
        let nextBestStreak = bestStreak;

        if (result === 'win') {
          soundService.playScore();
          vibrationService.success();
          nextPlayerScore += 1;
          nextStreak += 1;
          if (nextStreak > nextBestStreak) {
            nextBestStreak = nextStreak;
          }
        } else if (result === 'loss') {
          soundService.playGameOver();
          vibrationService.error();
          nextCpuScore += 1;
          nextStreak = 0;
        } else {
          soundService.playPop();
          vibrationService.tap();
        }

        setPlayerScore(nextPlayerScore);
        setCpuScore(nextCpuScore);
        setCurrentStreak(nextStreak);
        setBestStreak(nextBestStreak);

        const newRoundHistory: RPSRoundHistory = {
          round: currentRound,
          playerChoice: choice,
          cpuChoice: cpuMove,
          result,
        };

        const updatedHistory = [newRoundHistory, ...history];
        setHistory(updatedHistory);

        // Check if series is won/lost in Bo3/Bo5 or ended in Endless
        if (mode === 'endless') {
          if (result === 'loss') {
            setIsSeriesOver(true);
            setSeriesWinner('cpu');
            const finalScore = calculateRPSScore(mode, nextPlayerScore, nextStreak, nextBestStreak);
            if (onSeriesFinishRef.current) {
              onSeriesFinishRef.current('cpu', mode, nextPlayerScore, nextCpuScore, nextBestStreak, finalScore);
            }
          }
        } else {
          const targetStatus = isTargetWinsReached(mode, nextPlayerScore, nextCpuScore);
          if (targetStatus.isOver && targetStatus.winner) {
            setIsSeriesOver(true);
            setSeriesWinner(targetStatus.winner);
            const finalScore = calculateRPSScore(mode, nextPlayerScore, nextStreak, nextBestStreak);
            if (onSeriesFinishRef.current) {
              onSeriesFinishRef.current(targetStatus.winner, mode, nextPlayerScore, nextCpuScore, nextBestStreak, finalScore);
            }
          }
        }
      }, 700);
    },
    [phase, isSeriesOver, history, currentStreak, playerScore, cpuScore, bestStreak, currentRound, mode]
  );

  // Next round
  const nextRound = useCallback(() => {
    if (isSeriesOver) return;
    setPlayerChoice(null);
    setCpuChoice(null);
    setRoundResult(null);
    setPhase('selection');
    setCurrentRound((prev) => prev + 1);
  }, [isSeriesOver]);

  // Restart match / Reset series
  const restartSeries = useCallback(() => {
    setPhase('selection');
    setPlayerChoice(null);
    setCpuChoice(null);
    setRoundResult(null);
    setPlayerScore(0);
    setCpuScore(0);
    setCurrentStreak(0);
    setBestStreak(0);
    setCurrentRound(1);
    setHistory([]);
    setIsSeriesOver(false);
    setSeriesWinner(null);
  }, []);

  // Change Game Mode
  const handleSetMode = (newMode: RPSGameMode) => {
    setMode(newMode);
    restartSeries();
  };

  return {
    mode,
    phase,
    playerChoice,
    cpuChoice,
    roundResult,
    playerScore,
    cpuScore,
    currentStreak,
    bestStreak,
    currentRound,
    history,
    isSeriesOver,
    seriesWinner,
    selectChoice,
    nextRound,
    restartSeries,
    setMode: handleSetMode,
  };
}
