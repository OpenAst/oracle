import { Connection } from "@solana/web3.js";

export interface LaunchSource {
  readonly name: string;

  start(connection: Connection): Promise<void>;
}