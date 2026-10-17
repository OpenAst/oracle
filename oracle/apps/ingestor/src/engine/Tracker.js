import fs from "fs";
import path from "path";
import { PublicKey } from "@solana/web3.js";
import { getMintInfo, estimateUsdPrice } from "./PriceDiscovery";
import { computeROI, meetsMultiplier } from "./ROI";
import { notifyAlert } from "./Notifier";
const OUT = path.join(process.cwd(), "apps/ingestor", "pumpfun-tracks.jsonl");
export async function trackLaunch(event, connection) {
    const record = {
        ts: new Date().toISOString(),
        action: "start",
        signature: event.signature,
        mint: event.mint,
        creator: event.creator,
    };
    fs.appendFileSync(OUT, JSON.stringify(record) + "\n");
    // Poll mint account for basic info (supply, decimals, owner) a few times
    const mintKey = new PublicKey(event.mint);
    const attempts = 6;
    const delayMs = 30_000; // 30s
    for (let i = 0; i < attempts; i++) {
        try {
            const acct = await connection.getParsedAccountInfo(mintKey);
            const info = acct && acct.value && acct.value.data.parsed;
            const outBase = {
                ts: new Date().toISOString(),
                action: "mint-poll",
                attempt: i + 1,
                signature: event.signature,
                mint: event.mint,
                info: info || null,
            };
            // enrich with mint metadata and price estimate on first attempt
            if (i === 0) {
                try {
                    const meta = await getMintInfo(connection, event.mint);
                    outBase.meta = meta;
                    const usd = await estimateUsdPrice(connection, event.mint);
                    outBase.estimatedUsd = usd;
                    const buy = event.buyPriceUsd;
                    if (usd && buy) {
                        outBase.roi = computeROI(buy, usd);
                        outBase.meetsAlert = meetsMultiplier(buy, usd, 2); // example: 2x
                    }
                }
                catch (e) {
                    outBase.metaError = String(e);
                }
            }
            fs.appendFileSync(OUT, JSON.stringify(outBase) + "\n");
            // fire alert if it meets criteria
            if (outBase.meetsAlert) {
                try {
                    notifyAlert({
                        signature: event.signature,
                        mint: event.mint,
                        estimatedUsd: outBase.estimatedUsd,
                        roi: outBase.roi,
                    }).catch((e) => console.error('notifyAlert error', e));
                }
                catch (e) {
                    console.error('notifyAlert invocation failed', e);
                }
            }
        }
        catch (e) {
            const out = {
                ts: new Date().toISOString(),
                action: "mint-poll-error",
                attempt: i + 1,
                signature: event.signature,
                mint: event.mint,
                error: String(e),
            };
            fs.appendFileSync(OUT, JSON.stringify(out) + "\n");
        }
        await new Promise((r) => setTimeout(r, delayMs));
    }
    const done = {
        ts: new Date().toISOString(),
        action: "tracking-complete",
        signature: event.signature,
        mint: event.mint,
    };
    fs.appendFileSync(OUT, JSON.stringify(done) + "\n");
}
export default trackLaunch;
