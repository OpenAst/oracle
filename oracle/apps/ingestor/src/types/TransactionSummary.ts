import {
  ParsedInstruction,
  PartiallyDecodedInstruction,
} from "@solana/web3.js";

export interface TransactionSummary {
  signature: string;
  slot: number;
  version: string | number;
  blockTime: number | null;

  programs: string[];

  instructions: (
    | ParsedInstruction
    | PartiallyDecodedInstruction
  )[];

  innerInstructions: (
    | ParsedInstruction
    | PartiallyDecodedInstruction
  )[][];

  logs: string[];

  successful: boolean;
}