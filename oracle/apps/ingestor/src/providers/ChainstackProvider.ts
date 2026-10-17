import { Connection } from "@solana/web3.js";
import { env } from "../config/env";
import { BaseProvider } from "./BaseProvider";

export class ChainstackProvider implements BaseProvider {
  readonly name = "Chainstack";

  private connection: Connection;

  constructor() {
    this.connection = new Connection(
      env.chainstack.http!,
      {
        wsEndpoint: env.chainstack.wss!,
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