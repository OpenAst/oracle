import {
  ParsedInstruction,
  PartiallyDecodedInstruction,
  ParsedTransactionWithMeta,
} from "@solana/web3.js";

import { TransactionSummary } from "../types/TransactionSummary";

export class TransactionExplorer {
  explore(
    signature: string,
    tx: ParsedTransactionWithMeta
  ): TransactionSummary {

    const programs = this.extractPrograms(tx);

    return {
      signature,
      slot: tx.slot,
      version: tx.version ?? "legacy",

      blockTime: tx.blockTime ?? null,

      programs,

      instructions: tx.transaction.message.instructions,

      innerInstructions:
        tx.meta?.innerInstructions?.map(
          inner => inner.instructions
        ) ?? [],

      logs: tx.meta?.logMessages ?? [],

      successful: tx.meta?.err === null,
    };
  }

  private extractPrograms(
  tx: ParsedTransactionWithMeta
  ): string[] {

    const seen = new Set<string>();

    for (const log of tx.meta?.logMessages ?? []) {

      if (!log.startsWith("Program ")) {
        continue;
      }

      const match = log.match(/^Program ([1-9A-HJ-NP-Za-km-z]+) (invoke|success|failed|consumed)/);

      if (!match) {
        continue;
      }

      seen.add(match[1]);
    }

    return [...seen];
  }
}