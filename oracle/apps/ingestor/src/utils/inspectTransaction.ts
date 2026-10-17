import { VersionedTransactionResponse } from "@solana/web3.js";

export function inspectTransaction(tx: VersionedTransactionResponse) {
  console.log("================================");
  console.log("Slot:", tx.slot);
  console.log("Block Time:", tx.blockTime);
  console.log("Version:", tx.version);

  console.log("\nInstructions:");

  const message = tx.transaction.message;
  const accountKeys = message.getAccountKeys().staticAccountKeys;

  message.compiledInstructions.forEach((ix, index) => {
    console.log(`\nInstruction ${index}`);
    console.log(
      "Program:",
      accountKeys[ix.programIdIndex].toBase58()
    );

    console.log(
      "Accounts:",
      ix.accountKeyIndexes.map((i) =>
        accountKeys[i].toBase58()
      )
    );

    console.log("Data:", ix.data);
  });
}