import { Connection } from "@solana/web3.js";
import { env } from "../config/env";
export class PublicRpcProvider {
    name = "Public RPC";
    connection;
    constructor() {
        this.connection = new Connection(env.public.http, {
            wsEndpoint: env.public.wss,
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
