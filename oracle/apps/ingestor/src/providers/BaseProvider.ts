import { Connection } from "@solana/web3.js";

export interface BaseProvider {
  readonly name: string;

  getConnection(): Connection;

  isHealthy(): Promise<boolean>;
}