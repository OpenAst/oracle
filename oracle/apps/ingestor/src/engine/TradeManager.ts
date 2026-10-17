import fs from "fs";
import path from "path";
import { Connection, Keypair, PublicKey, LAMPORTS_PER_SOL, SystemProgram, Transaction, sendAndConfirmTransaction } from "@solana/web3.js";

export type TradeOptions = {
  rpcUrl?: string;
  maxSpendSol?: number;
  slippagePct?: number;
};

export class TradeManager {
  connection: Connection;
  opts: TradeOptions;

  constructor(connection: Connection, opts: TradeOptions = {}) {
    this.connection = connection;
    this.opts = opts;
  }

  loadKeypairFromFile(filePath: string): Keypair {
    const full = path.resolve(filePath.replace(/^~/, process.env.HOME || ''));
    const raw = fs.readFileSync(full, 'utf8');
    const arr = JSON.parse(raw) as number[];
    return Keypair.fromSecretKey(Uint8Array.from(arr));
  }

  async getJupiterPrice(mintIn: string, mintOut: string): Promise<number | null> {
    try {
      const url = `https://quote-api.jup.ag/v1/price?inputMint=${encodeURIComponent(mintIn)}&outputMint=${encodeURIComponent(mintOut)}&amount=1`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const j = await res.json();
      if (typeof j.price === 'number') return j.price;
      if (j?.data && typeof j.data?.price === 'number') return j.data.price;
      return null;
    } catch (e) {
      return null;
    }
  }

  async dryRunSwap(mintIn: string, mintOut: string, amountIn: number) {
    const price = await this.getJupiterPrice(mintIn, mintOut);
    return { price, mintIn, mintOut, amountIn };
  }

  async executeDevnetDemoBuy(payer: Keypair, spendSol: number) {
    // simple SOL transfer to a random account to demonstrate signing/sending on devnet
    const receiver = Keypair.generate();
    const lamports = Math.floor(spendSol * LAMPORTS_PER_SOL);
    const tx = new Transaction().add(SystemProgram.transfer({ fromPubkey: payer.publicKey, toPubkey: receiver.publicKey, lamports }));
    const sig = await sendAndConfirmTransaction(this.connection, tx, [payer]);
    return { sig, receiver: receiver.publicKey.toBase58(), lamports };
  }
}

export default TradeManager;
