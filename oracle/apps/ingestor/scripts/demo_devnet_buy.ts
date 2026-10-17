import path from 'path';
import { TradeManager } from '../src/engine/TradeManager';
import { Connection, clusterApiUrl } from '@solana/web3.js';

async function main() {
  const keyPath = process.argv[2];
  if (!keyPath) {
    console.error('Usage: pnpm exec tsx apps/ingestor/scripts/demo_devnet_buy.ts /path/to/keypair.json');
    process.exit(1);
  }

  const conn = new Connection(clusterApiUrl('devnet'), 'confirmed');
  const tm = new TradeManager(conn, {});
  const kp = tm.loadKeypairFromFile(keyPath);
  console.log('Loaded keypair', kp.publicKey.toBase58());
  const res = await tm.executeDevnetDemoBuy(kp, 0.0005);
  console.log('demo buy result', res);
}

main().catch(e => { console.error(e); process.exit(2); });
