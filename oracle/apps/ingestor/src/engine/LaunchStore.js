import fs from "fs";
import path from "path";
const LAUNCH_LOG_FILE = path.join(process.cwd(), "pumpfun-launches.jsonl");
export function persistLaunch(event) {
    try {
        // Ensure idempotency: skip if signature or mint already persisted
        if (fs.existsSync(LAUNCH_LOG_FILE)) {
            const existing = fs.readFileSync(LAUNCH_LOG_FILE, "utf8");
            const lines = existing.split("\n").filter(Boolean);
            for (const l of lines) {
                try {
                    const obj = JSON.parse(l);
                    if (obj.signature === event.signature) {
                        console.log("Launch already persisted (signature)");
                        return;
                    }
                    if (obj.mint === event.mint) {
                        console.log("Launch already persisted (mint)");
                        return;
                    }
                }
                catch { }
            }
        }
        const line = JSON.stringify(event) + "\n";
        fs.appendFileSync(LAUNCH_LOG_FILE, line, {
            encoding: "utf8",
            flag: "a",
        });
    }
    catch (error) {
        console.error("Failed to persist launch event:", error);
    }
}
