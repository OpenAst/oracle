import { Connection } from "@solana/web3.js";
import { LaunchSource } from "../protocols/LaunchAdapter";

export class LaunchEngine {
  constructor(
    private readonly connection: Connection,
    private readonly sources: LaunchSource[]
  ) {}

  async start() {
    console.log("Starting Launch Engine");

    for (const source of this.sources) {
      console.log(`Loading source: ${source.name}`);
      await source.start(this.connection);
    }

    console.log("Launch Engine Ready");
  }
}