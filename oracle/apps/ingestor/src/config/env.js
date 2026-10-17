import * as dotenv from "dotenv";
import path from "path";
import { existsSync } from "fs";
function getEnvPath(startDir) {
    let currentDir = startDir;
    while (true) {
        const candidate = path.join(currentDir, ".env");
        if (existsSync(candidate)) {
            return candidate;
        }
        const parentDir = path.dirname(currentDir);
        if (parentDir === currentDir) {
            return undefined;
        }
        currentDir = parentDir;
    }
}
const envPath = getEnvPath(process.cwd());
if (envPath) {
    dotenv.config({ path: envPath });
}
else {
    dotenv.config();
}
export const env = {
    primaryProvider: process.env.PRIMARY_PROVIDER ?? "quicknode",
    quicknode: {
        http: process.env.QUICKNODE_HTTP,
        wss: process.env.QUICKNODE_WSS,
    },
    chainstack: {
        http: process.env.CHAINSTACK_HTTP,
        wss: process.env.CHAINSTACK_WSS,
    },
    public: {
        http: process.env.PUBLIC_RPC_HTTP,
        wss: process.env.PUBLIC_RPC_WSS,
    },
    webhook: process.env.WEBHOOK_URL,
};
switch (env.primaryProvider) {
    case "quicknode":
        if (!env.quicknode.http || !env.quicknode.wss) {
            throw new Error("QuickNode environment variables are missing.");
        }
        break;
    case "chainstack":
        if (!env.chainstack.http || !env.chainstack.wss) {
            throw new Error("Chainstack environment variables are missing.");
        }
        break;
    case "public":
        if (!env.public.http || !env.public.wss) {
            throw new Error("Public RPC environment variables are missing.");
        }
        break;
    default:
        throw new Error(`Unknown provider: ${env.primaryProvider}`);
}
