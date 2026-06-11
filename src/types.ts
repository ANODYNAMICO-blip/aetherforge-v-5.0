export interface Complex {
  re: number;
  im: number;
}

export interface Hypothesis {
  id: string;
  value: number; // mapped from content.value
  energy: number;
  coherence: number;
  resonanceSignature: number[]; // 8-dimensional float array
  densityMatrix: Complex[][]; // 4x4 complex density matrix
  level: number;
  age: number;
  domain: string; // life, market, creative, identity
}

export interface ManifoldState {
  name: string;
  hypotheses: Hypothesis[];
  weights: { [key: string]: number };
}

export interface MetaParameters {
  influence: number;
  mutation: number;
  deathThreshold: number;
  birthRate: number;
}

export interface LedgerEntry {
  tick: number;
  meanCoherence: number;
  population: number;
  influence: number;
  timestamp: string;
}

export interface GrokResponse {
  insights: string;
  creativeOracleSymbol: string;
  metaNotes: string;
}
