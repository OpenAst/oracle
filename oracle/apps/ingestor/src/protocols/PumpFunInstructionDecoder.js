import bs58 from "bs58";
import { PumpInstruction } from "../types/PumpInstruction";
import { PROGRAMS } from "../config/programs";
export class PumpFunInstructionDecoder {
    static decode(summary) {
        const byLog = this.decodeFromLogs(summary.logs);
        if (byLog !== PumpInstruction.UNKNOWN) {
            console.log(`PumpFunInstructionDecoder: decoded from logs => ${byLog}`);
            return byLog;
        }
        const instructions = [
            ...summary.instructions,
            ...summary.innerInstructions.flat(),
        ];
        console.log(`PumpFunInstructionDecoder: no log discriminator, scanning ${instructions.length} instructions (outer=${summary.instructions.length}, inner=${summary.innerInstructions.flat().length})`);
        let pumpFunCount = 0;
        let unknownCount = 0;
        const unknownDiscriminators = [];
        for (const instruction of instructions) {
            if (!("programId" in instruction)) {
                continue;
            }
            if (typeof instruction.programId === "string") {
                continue;
            }
            if (instruction.programId.toBase58() !== PROGRAMS.PUMP_FUN) {
                continue;
            }
            pumpFunCount += 1;
            if (!("data" in instruction)) {
                continue;
            }
            const bytes = bs58.decode(instruction.data);
            if (bytes.length < 8) {
                unknownCount += 1;
                unknownDiscriminators.push("<too short>");
                continue;
            }
            const discriminator = Buffer.from(bytes.slice(0, 8)).toString("hex");
            unknownDiscriminators.push(discriminator);
            switch (discriminator) {
                case "28bdc951c6f52b38":
                    return PumpInstruction.CREATE;
                case "66063d1201daebea":
                    return PumpInstruction.BUY;
                case "33e685a4017f83ad":
                    return PumpInstruction.SELL;
                default:
                    unknownCount += 1;
                    break;
            }
        }
        if (pumpFunCount > 0) {
            console.log(`PumpFunInstructionDecoder: scanned ${pumpFunCount} Pump.fun instructions, unknown discriminators=${unknownCount}, samples=[${unknownDiscriminators.slice(0, 5).join(", ")}]
      `);
        }
        return PumpInstruction.UNKNOWN;
    }
    static decodeFromLogs(logs) {
        let foundBuy = false;
        let foundSell = false;
        let foundMigrate = false;
        // Track the most-recently invoked program so lines like "Program log: ..."
        // (which omit the program id) can be associated with the right program.
        let currentProgram = null;
        for (const log of logs) {
            const invokeMatch = log.match(/^Program ([1-9A-HJ-NP-Za-km-z]+) (invoke|consumed|success|failed)/);
            if (invokeMatch) {
                currentProgram = invokeMatch[1];
                continue;
            }
            const fullLogMatch = log.match(/^Program ([1-9A-HJ-NP-Za-km-z]+) log: (.*)$/);
            if (fullLogMatch) {
                const prog = fullLogMatch[1];
                const msg = fullLogMatch[2];
                if (prog !== PROGRAMS.PUMP_FUN) {
                    continue;
                }
                // Examples: "Instruction: Create", "CreateIdempotent", "CreateTokenAccount"
                if (msg === "Create" || msg === "CreateIdempotent" || msg.includes("Create")) {
                    return PumpInstruction.CREATE;
                }
                if (msg === "Buy" || msg === "BuyExactSolIn") {
                    foundBuy = true;
                    continue;
                }
                if (msg === "Sell" || msg === "SellV2") {
                    foundSell = true;
                    continue;
                }
                if (msg === "Migrate") {
                    foundMigrate = true;
                    continue;
                }
                continue;
            }
            // Lines like "Program log: Instruction: Buy" use the last invoked program.
            if (log.startsWith("Program log: ")) {
                if (currentProgram !== PROGRAMS.PUMP_FUN) {
                    continue;
                }
                const msg = log.replace("Program log: ", "");
                if (msg === "Instruction: Create" || msg === "Create" || msg === "CreateIdempotent" || msg.includes("Create")) {
                    return PumpInstruction.CREATE;
                }
                if (msg === "Instruction: Buy" || msg === "Buy" || msg === "BuyExactSolIn") {
                    foundBuy = true;
                    continue;
                }
                if (msg === "Instruction: Sell" || msg === "Sell" || msg === "SellV2") {
                    foundSell = true;
                    continue;
                }
                if (msg === "Migrate") {
                    foundMigrate = true;
                    continue;
                }
            }
        }
        if (foundBuy)
            return PumpInstruction.BUY;
        if (foundSell)
            return PumpInstruction.SELL;
        if (foundMigrate)
            return PumpInstruction.MIGRATE;
        return PumpInstruction.UNKNOWN;
    }
}
