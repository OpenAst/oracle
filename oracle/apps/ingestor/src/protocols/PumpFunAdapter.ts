import { ParsedInstruction, PartiallyDecodedInstruction } from "@solana/web3.js";
import { PROGRAMS } from "../config/programs";
import { LaunchEvent } from "../types/LaunchEvent";
import { TransactionSummary } from "../types/TransactionSummary";
import { PumpInstruction } from "../types/PumpInstruction";
import { ProtocolAdapter } from "./ProtocolAdapter";
import { PumpFunInstructionDecoder } from "./PumpFunInstructionDecoder";
import { persistCapture } from "../engine/CaptureStore";
import { Connection, PublicKey } from "@solana/web3.js";
import fs from "fs";
import path from "path";

export class PumpFunAdapter implements ProtocolAdapter {
  readonly name = "Pump.fun";

  supports(summary: TransactionSummary): boolean {
    return summary.programs.includes(PROGRAMS.PUMP_FUN);
  }

  async parse(
  summary: TransactionSummary,
  connection: Connection
  ): Promise<LaunchEvent | null> {

    // persist every Pump.fun-related transaction for later analysis
    try {
      persistCapture(summary);
    } catch (e) {
      console.error("Error persisting Pump.fun capture:", e);
    }

    const instruction = PumpFunInstructionDecoder.decode(summary);
    console.log(`Pump.fun instruction: ${instruction}`);

    if (instruction !== PumpInstruction.CREATE) {
      return null;
    }

    const launch = await this.parseCreate(summary, connection);
    if (launch) {
      console.log(`🚀 Pump.fun CREATE detected: signature=${summary.signature} mint=${launch.mint} creator=${launch.creator}`);
    } else {
      console.log(`Pump.fun CREATE matched by decoder but parseCreate returned null for signature=${summary.signature}`);
    }

    return launch;
  }

  private getInstruction(
    summary: TransactionSummary
  ): PumpInstruction {

    for (const log of summary.logs) {

      if (!log.startsWith("Program log: Instruction:")) {
        continue;
      }

      const instruction = log.replace(
        "Program log: Instruction: ",
        ""
      );

      switch (instruction) {
        case "Create":
          return PumpInstruction.CREATE;

        case "Buy":
          return PumpInstruction.BUY;

        case "Sell":
          return PumpInstruction.SELL;

        case "Migrate":
          return PumpInstruction.MIGRATE;

        default:
          return PumpInstruction.UNKNOWN;
      }
    }

    return PumpInstruction.UNKNOWN;
  }

  private async parseCreate(
    summary: TransactionSummary,
    connection: Connection
  ): Promise<LaunchEvent | null> {

    const instructions = [
      ...summary.instructions,
      ...summary.innerInstructions.flat(),
    ];

    console.log(
      `Pump.fun parseCreate inspecting instructions: outer=${summary.instructions.length} inner=${summary.innerInstructions.length}`
    );

    const pumpInstruction = instructions.find(
      instruction =>
        "programId" in instruction &&
        typeof instruction.programId !== "string" &&
        instruction.programId.toBase58() === PROGRAMS.PUMP_FUN &&
        "accounts" in instruction
    );

    if (!pumpInstruction) {
      console.log("Pump.fun CREATE detected but no Pump.fun instruction found.");
      return null;
    }

    const mint = this.getAccountAt(pumpInstruction, 1);
    const creator = this.getAccountAt(pumpInstruction, 14);

    if (!mint || !creator) {
      console.log("Pump.fun CREATE missing expected mint or creator accounts.");
      return null;
    }

    // Verify mint account is a valid SPL token mint
    try {
      const mintPk = new PublicKey(mint);
      const acc = await connection.getAccountInfo(mintPk, "confirmed");
      if (!acc) {
        const evidence = this.findTokenEvidence(summary, mint);
        if (evidence.length > 0) {
          console.log('Pump.fun CREATE: mint account not found but token-program evidence exists — accepting');
        } else {
          await this.recordCreateFailure(summary.signature, mint, creator, { reason: 'mint-not-found', tokenEvidence: evidence }, summary.logs);
          console.log("Pump.fun CREATE verification failed: mint account not found");
          return null;
        }
      }

      if (!acc || acc.owner.toBase58() !== PROGRAMS.TOKEN) {
        // try to relax: accept if token-program instructions reference this mint
        const evidence = this.findTokenEvidence(summary, mint);
        if (evidence.length > 0) {
          console.log('Pump.fun CREATE: mint owner mismatch but token-program evidence found — accepting');
        } else {
          // log failure example for offline analysis
          const accInfo = acc ? { owner: acc.owner.toBase58(), lamports: acc.lamports, dataLength: acc.data.length } : null;
          await this.recordCreateFailure(summary.signature, mint, creator, { reason: 'mint-owner-mismatch', acc: accInfo, tokenEvidence: evidence }, summary.logs);
          console.log("Pump.fun CREATE verification failed: mint owner is not SPL Token program");
          return null;
        }
      }
    } catch (e) {
      await this.recordCreateFailure(summary.signature, mint, creator, { reason: 'verification-error', error: String(e) }, summary.logs);
      console.log("Pump.fun CREATE verification error:", e);
      return null;
    }

    if (!mint || !creator) {
      console.log("Pump.fun CREATE missing expected mint or creator accounts.");
      return null;
    }

    console.log("🚀 NEW PUMP.FUN LAUNCH");
    console.log("Signature:", summary.signature);
    console.log("Mint:", mint);
    console.log("Creator:", creator);

    return {
      source: this.name,
      signature: summary.signature,
      slot: summary.slot,
      timestamp: summary.blockTime ?? undefined,
      mint,
      creator,
      programId: PROGRAMS.PUMP_FUN,
    };
  }

  private async recordCreateFailure(signature: string, mint: string, creator: string, details: any, logs: string[]) {
    try {
      const outDir = path.join(process.cwd(), 'apps', 'ingestor');
      const file = path.join(outDir, 'pumpfun-create-failures.jsonl');
      const record = {
        ts: new Date().toISOString(),
        signature,
        mint,
        creator,
        details,
        logs: (logs || []).slice(-20),
      };
      fs.appendFileSync(file, JSON.stringify(record) + '\n');
    } catch (e) {
      console.error('failed to record create failure', e);
    }
  }

  private findTokenEvidence(summary: TransactionSummary, mint: string): string[] {
    const instructions = [
      ...summary.instructions,
      ...summary.innerInstructions.flat(),
    ];

    const matches: string[] = [];

    for (const inst of instructions) {
      if (!('programId' in inst)) continue;
      const pid = typeof inst.programId === 'string' ? inst.programId : inst.programId.toBase58();
      if (pid !== PROGRAMS.TOKEN && pid !== PROGRAMS.ASSOCIATED_TOKEN) continue;

      // parsed instruction shape
      // @ts-ignore
      const parsed = (inst as any).parsed;
      if (parsed && parsed.info) {
        const info: any = parsed.info;
        const typ = parsed.type || 'parsed';
        if (info.mint && info.mint === mint) {
          matches.push(`${pid}:${typ}:mint`);
        }
        if (info.account && info.account === mint) {
          matches.push(`${pid}:${typ}:account`);
        }
        if (info.destination && info.destination === mint) {
          matches.push(`${pid}:${typ}:destination`);
        }
      }

      // accounts array may contain the mint
      // @ts-ignore
      const accountsField = (inst as any).accounts;
      if (accountsField && Array.isArray(accountsField)) {
        // normalize
        const accs = accountsField.map((a: any) => (typeof a === 'string' ? a : (a && a.toBase58 ? a.toBase58() : null)));
        if (accs.includes(mint)) {
          matches.push(`${pid}:accounts`);
        }
      }
    }
    // Also scan plain logs for common token-program instruction hints
    const tokenKeywords = ['MintTo', 'TransferChecked', 'InitializeMint', 'InitializeAccount', 'CreateAccount', 'ApproveChecked', 'Burn', 'Transfer'];
    for (const log of summary.logs || []) {
      for (const kw of tokenKeywords) {
        if (log.includes(`Instruction: ${kw}`) || log.includes(kw)) {
          matches.push(`log:${kw}`);
        }
      }

      // detect program ids that contain 'Token' (covers Tokenz... wrappers)
      const m = log.match(/^Program ([A-Za-z0-9]+) /);
      if (m && m[1] && m[1].toLowerCase().includes('token')) {
        matches.push(`log:program:${m[1]}`);
      }
    }

    return Array.from(new Set(matches));
  }


  private getAccountAt(
    instruction: ParsedInstruction | PartiallyDecodedInstruction,
    index: number
  ): string | null {
    if (!("accounts" in instruction)) {
      return null;
    }

    const account = instruction.accounts[index];

    if (!account) {
      return null;
    }

    return this.accountToString(account);
  }

  private accountToString(
    account: string | { toBase58: () => string }
  ): string {
    if (typeof account === "string") {
      return account;
    }

    return account.toBase58();
  }
}