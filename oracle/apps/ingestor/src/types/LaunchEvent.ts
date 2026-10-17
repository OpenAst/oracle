export interface LaunchEvent {
  source: string;

  signature: string;

  slot: number;

  timestamp?: number;

  mint: string;

  creator: string;

  programId: string;
}