import fs from "fs";
import path from "path";
import { TransactionSummary } from "../types/TransactionSummary";

const CAPTURE_LOG_FILE = path.join(process.cwd(), "pumpfun-captures.jsonl");

export function persistCapture(summary: TransactionSummary): void {
  const line = JSON.stringify(summary) + "\n";

  try {
    fs.appendFileSync(CAPTURE_LOG_FILE, line, {
      encoding: "utf8",
      flag: "a",
    });
  } catch (error) {
    console.error("Failed to persist pump.fun capture:", error);
  }
}

export default persistCapture;
