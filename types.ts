
export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  MERGING = 'MERGING',     // Success animation state
  EXPLODING = 'EXPLODING', // Failure animation state
  GAME_OVER = 'GAME_OVER'
}

export type Operator = '+' | '-' | '×' | '÷';

export interface GameSettings {
  maxNumber: number;
  operators: Operator[];
  operandCount: number; // 2 to 4
  allowParentheses: boolean;
}

export type PartType = 'number' | 'operator' | 'paren_open' | 'paren_close';

export interface ExpressionPart {
  id: string; // unique id for list rendering
  type: PartType;
  value: string | number;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  velocity: { x: number; y: number };
}

export interface BubbleData {
  value: number;
  color: string;
}

export interface HistoryItem {
  id: string;
  expression: string;
  result: number;
}
