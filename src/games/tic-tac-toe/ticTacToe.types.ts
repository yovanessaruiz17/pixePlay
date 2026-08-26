export type PlayerSymbol = 'X' | 'O';
export type CellValue = PlayerSymbol | null;
export type BoardState = CellValue[];

export type GameMode = 'pve' | 'pvp'; // vs CPU or 2 Players Local
export type CpuDifficulty = 'easy' | 'medium' | 'hard';

export interface WinResult {
  winner: PlayerSymbol | 'draw' | null;
  line: [number, number, number] | null;
}

export interface TicTacToeState {
  board: BoardState;
  currentTurn: PlayerSymbol;
  playerSymbol: PlayerSymbol; // Human symbol in PvE
  mode: GameMode;
  difficulty: CpuDifficulty;
  winner: PlayerSymbol | 'draw' | null;
  winningLine: [number, number, number] | null;
  isCpuThinking: boolean;
  scoreSeries: {
    xWins: number;
    oWins: number;
    draws: number;
  };
  totalRounds: number;
}
