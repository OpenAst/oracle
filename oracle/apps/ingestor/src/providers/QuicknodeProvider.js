import { Connection } from "@solana/web3.js";
import { env } from "../config/env";
export class QuickNodeProvider {
    name = "QuickNode";
    connection;
    constructor() {
        this.connection = new Connection(env.quicknode.http, {
            wsEndpoint: env.quicknode.wss,
            commitment: "confirmed",
        });
    }
    getConnection() {
        return this.connection;
    }
    async isHealthy() {
        try {
            await this.connection.getSlot();
            return true;
        }
        catch {
            return false;
        }
    }
}
