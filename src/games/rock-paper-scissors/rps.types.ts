export type RPSChoice = 'rock' | 'paper' | 'scissors';
export type RPSRoundResult = 'win' | 'loss' | 'draw';
export type RPSGameMode = 'bo3' | 'bo5' | 'endless';

export type GamePhase = 'selection' | 'revealing' | 'result';

export interface RPSRoundHistory {
  round: number;
  playerChoice: RPSChoice;
  cpuChoice: RPSChoice;
  result: RPSRoundResult;
}

export interface RPSState {
  mode: RPSGameMode;
  phase: GamePhase;
  playerChoice: RPSChoice | null;
  cpuChoice: RPSChoice | null;
  roundResult: RPSRoundResult | null;
  playerScore: number;
  cpuScore: number;
  currentStreak: number;
  bestStreak: number;
  currentRound: number;
  history: RPSRoundHistory[];
  isSeriesOver: boolean;
  seriesWinner: 'player' | 'cpu' | null;
}
