import { LaunchEvent } from "../types/LaunchEvent";
import { TransactionSummary } from "../types/TransactionSummary";
import { Connection } from "@solana/web3.js";

export interface ProtocolAdapter {
  readonly name: string;

  supports(summary: TransactionSummary): boolean;

  parse(summary: TransactionSummary, connection: Connection): Promise<LaunchEvent | null>;
}