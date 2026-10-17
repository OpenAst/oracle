import { Connection } from "@solana/web3.js";
import { env } from "../config/env";
import { BaseProvider } from "./BaseProvider";

export class PublicRpcProvider implements BaseProvider {
  readonly name = "Public RPC";

  private connection: Connection;

  constructor() {
    this.connection = new Connection(
      env.public.http!,
      {
        wsEndpoint: env.public.wss!,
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