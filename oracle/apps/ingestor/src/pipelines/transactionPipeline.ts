import {
  Connection,
  Logs,
} from "@solana/web3.js";
import { ParsedTransactionWithMeta } from "@solana/web3.js";
import { PROGRAMS } from "../config/programs";
import { TransactionExplorer } from "../explorer/TransactionExplorer";
import { ProtocolManager } from "../protocols/ProtocolManager";
import { PumpFunAdapter } from "../protocols/PumpFunAdapter";
import { PublicKey } from "@solana/web3.js";

const protocolManager = new ProtocolManager([
  new PumpFunAdapter(),
]);


let processing = false;

export function startTransactionPipeline(connection: Connection) {
  console.log("Subscribing to Pump.fun logs...");
  connection.onLogs(
    new PublicKey(PROGRAMS.PUMP_FUN),
    async (logs: Logs) => {
      if (logs.err) return;

      if (processing) return;


      processing = true;
      console.log("New log:", logs.signature);

      try {
        const tx: ParsedTransactionWithMeta | null =
          await connection.getParsedTransaction(logs.signature, {
            maxSupportedTransactionVersion: 0,
          });

        if (!tx) return;
        console.log("========== LOGS ==========");

        const txLogs = tx.meta?.logMessages ?? [];
        if (txLogs.length === 0) {
          console.log("<no log messages>");
        } else {
          for (const log of txLogs) {
            console.log(log);
          }
        }

        console.log("==========================");

        const explorer = new TransactionExplorer();

        const summary = explorer.explore(
            logs.signature,
            tx
        );
        console.log("✅ Summary created");

        await protocolManager.process(summary, connection);

        } finally {
        processing = false;
      }
    },
    "confirmed"
  );

}