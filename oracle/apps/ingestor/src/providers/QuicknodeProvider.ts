import { Connection } from "@solana/web3.js";
import { env } from "../config/env";
import { BaseProvider } from "./BaseProvider";

export class QuickNodeProvider implements BaseProvider {
  readonly name = "QuickNode";

  private connection: Connection;

  constructor() {
    this.connection = new Connection(
      env.quicknode.http!,
      {
        wsEndpoint: env.quicknode.wss!,
        commitment: "confirmed",
      }
    );
  }

  getConnection(): Connection {
    return this.connection;
  }

  async isHealthy(): Promise<boolean> {
    try {
      await this.connection.getSlot();
      return true;
    } catch {
      return false;
    }
  }
}