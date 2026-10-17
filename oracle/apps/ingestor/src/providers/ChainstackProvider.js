import { Connection } from "@solana/web3.js";
import { env } from "../config/env";
export class ChainstackProvider {
    name = "Chainstack";
    connection;
    constructor() {
        this.connection = new Connection(env.chainstack.http, {
            wsEndpoint: env.chainstack.wss,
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
