import { useState, useEffect, useCallback, useRef } from 'react';
import {
  BoardState,
  PlayerSymbol,
  GameMode,
  CpuDifficulty,
  TicTacToeState,
} from './ticTacToe.types';
import {
  createEmptyBoard,
  checkWinResult,
  getCpuMove,
} from './ticTacToe.logic';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

export interface UseTicTacToeProps {
  onRoundFinish?: (
    winner: PlayerSymbol | 'draw',
    mode: GameMode,
    difficulty: CpuDifficulty,
    playerSymbol: PlayerSymbol,
    movesCount: number
  ) => void;
}

export function useTicTacToe({ onRoundFinish }: UseTicTacToeProps = {}) {
  const [board, setBoard] = useState<BoardState>(createEmptyBoard);
  const [currentTurn, setCurrentTurn] = useState<PlayerSymbol>('X');
  const [playerSymbol, setPlayerSymbol] = useState<PlayerSymbol>('X');
  const [mode, setMode] = useState<GameMode>('pve');
  const [difficulty, setDifficulty] = useState<CpuDifficulty>('medium');
  const [winner, setWinner] = useState<PlayerSymbol | 'draw' | null>(null);
  const [winningLine, setWinningLine] = useState<[number, number, number] | null>(null);
  const [isCpuThinking, setIsCpuThinking] = useState(false);
  const [scoreSeries, setScoreSeries] = useState({ xWins: 0, oWins: 0, draws: 0 });
  const [totalRounds, setTotalRounds] = useState(0);

  const onRoundFinishRef = useRef(onRoundFinish);
  onRoundFinishRef.current = onRoundFinish;

  const aiSymbol: PlayerSymbol = playerSymbol === 'X' ? 'O' : 'X';

  // Handle cell click by human
  const makeMove = useCallback(
    (index: number) => {
      if (board[index] !== null || winner !== null || isCpuThinking) {
        return;
      }

      // In PvE mode, only allow moves on player's turn
      if (mode === 'pve' && currentTurn !== playerSymbol) {
        return;
      }

      const nextBoard = [...board];
      nextBoard[index] = currentTurn;

      // Audio & vibration
      soundService.playPop(currentTurn === 'X' ? 440 : 587);
      vibrationService.tap();

      const winResult = checkWinResult(nextBoard);
      setBoard(nextBoard);

      if (winResult.winner !== null) {
        setWinner(winResult.winner);
        setWinningLine(winResult.line);
        setTotalRounds((prev) => prev + 1);

        if (winResult.winner === 'X') {
          setScoreSeries((prev) => ({ ...prev, xWins: prev.xWins + 1 }));
        } else if (winResult.winner === 'O') {
          setScoreSeries((prev) => ({ ...prev, oWins: prev.oWins + 1 }));
        } else if (winResult.winner === 'draw') {
          setScoreSeries((prev) => ({ ...prev, draws: prev.draws + 1 }));
        }

        const movesCount = nextBoard.filter((c) => c !== null).length;
        if (onRoundFinishRef.current) {
          onRoundFinishRef.current(winResult.winner, mode, difficulty, playerSymbol, movesCount);
        }
      } else {
        setCurrentTurn((prev) => (prev === 'X' ? 'O' : 'X'));
      }
    },
    [board, winner, isCpuThinking, mode, currentTurn, playerSymbol, difficulty]
  );

  // CPU Turn Effect
  useEffect(() => {
    if (mode !== 'pve' || winner !== null) return;
    if (currentTurn !== aiSymbol) return;

    setIsCpuThinking(true);

    const timer = setTimeout(() => {
      const cpuIndex = getCpuMove(board, difficulty, aiSymbol, playerSymbol);

      if (cpuIndex !== -1 && board[cpuIndex] === null) {
        const nextBoard = [...board];
        nextBoard[cpuIndex] = aiSymbol;

        soundService.playPop(aiSymbol === 'X' ? 440 : 587);
        vibrationService.tap();

        const winResult = checkWinResult(nextBoard);
        setBoard(nextBoard);

        if (winResult.winner !== null) {
          setWinner(winResult.winner);
          setWinningLine(winResult.line);
          setTotalRounds((prev) => prev + 1);

          if (winResult.winner === 'X') {
            setScoreSeries((prev) => ({ ...prev, xWins: prev.xWins + 1 }));
          } else if (winResult.winner === 'O') {
            setScoreSeries((prev) => ({ ...prev, oWins: prev.oWins + 1 }));
          } else if (winResult.winner === 'draw') {
            setScoreSeries((prev) => ({ ...prev, draws: prev.draws + 1 }));
          }

          const movesCount = nextBoard.filter((c) => c !== null).length;
          if (onRoundFinishRef.current) {
            onRoundFinishRef.current(winResult.winner, mode, difficulty, playerSymbol, movesCount);
          }
        } else {
          setCurrentTurn(playerSymbol);
        }
      }

      setIsCpuThinking(false);
    }, 450);

    return () => clearTimeout(timer);
  }, [board, currentTurn, mode, aiSymbol, playerSymbol, difficulty, winner]);

  // Restart current round
  const restartRound = useCallback(() => {
    setBoard(createEmptyBoard());
    setCurrentTurn('X');
    setWinner(null);
    setWinningLine(null);
    setIsCpuThinking(false);
  }, []);

  // Reset entire match/series
  const resetMatch = useCallback(() => {
    restartRound();
    setScoreSeries({ xWins: 0, oWins: 0, draws: 0 });
    setTotalRounds(0);
  }, [restartRound]);

  // Change mode
  const handleSetMode = (newMode: GameMode) => {
    setMode(newMode);
    resetMatch();
  };

  // Change difficulty
  const handleSetDifficulty = (newDiff: CpuDifficulty) => {
    setDifficulty(newDiff);
    resetMatch();
  };

  // Change player symbol (X or O)
  const handleSetPlayerSymbol = (sym: PlayerSymbol) => {
    setPlayerSymbol(sym);
    resetMatch();
  };

  return {
    board,
    currentTurn,
    playerSymbol,
    aiSymbol,
    mode,
    difficulty,
    winner,
    winningLine,
    isCpuThinking,
    scoreSeries,
    totalRounds,
    makeMove,
    restartRound,
    resetMatch,
    setMode: handleSetMode,
    setDifficulty: handleSetDifficulty,
    setPlayerSymbol: handleSetPlayerSymbol,
  };
}
