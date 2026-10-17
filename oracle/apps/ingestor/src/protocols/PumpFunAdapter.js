import { PROGRAMS } from "../config/programs";
import { PumpInstruction } from "../types/PumpInstruction";
import { PumpFunInstructionDecoder } from "./PumpFunInstructionDecoder";
import { persistCapture } from "../engine/CaptureStore";
import { PublicKey } from "@solana/web3.js";
export class PumpFunAdapter {
    name = "Pump.fun";
    supports(summary) {
        return summary.programs.includes(PROGRAMS.PUMP_FUN);
    }
    async parse(summary, connection) {
        // persist every Pump.fun-related transaction for later analysis
        try {
            persistCapture(summary);
        }
        catch (e) {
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
        }
        else {
            console.log(`Pump.fun CREATE matched by decoder but parseCreate returned null for signature=${summary.signature}`);
        }
        return launch;
    }
    getInstruction(summary) {
        for (const log of summary.logs) {
            if (!log.startsWith("Program log: Instruction:")) {
                continue;
            }
            const instruction = log.replace("Program log: Instruction: ", "");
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
    async parseCreate(summary, connection) {
        const instructions = [
            ...summary.instructions,
            ...summary.innerInstructions.flat(),
        ];
        console.log(`Pump.fun parseCreate inspecting instructions: outer=${summary.instructions.length} inner=${summary.innerInstructions.length}`);
        const pumpInstruction = instructions.find(instruction => "programId" in instruction &&
            typeof instruction.programId !== "string" &&
            instruction.programId.toBase58() === PROGRAMS.PUMP_FUN &&
            "accounts" in instruction);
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
                console.log("Pump.fun CREATE verification failed: mint account not found");
                return null;
            }
            if (acc.owner.toBase58() !== PROGRAMS.TOKEN) {
                console.log("Pump.fun CREATE verification failed: mint owner is not SPL Token program");
                return null;
            }
        }
        catch (e) {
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
    getAccountAt(instruction, index) {
        if (!("accounts" in instruction)) {
            return null;
        }
        const account = instruction.accounts[index];
        if (!account) {
            return null;
        }
        return this.accountToString(account);
    }
    accountToString(account) {
        if (typeof account === "string") {
            return account;
        }
        return account.toBase58();
    }
}
