const fs = require('fs');
const path = require('path');
const { Keypair, Connection, clusterApiUrl } = require('@solana/web3.js');

async function main() {
  const kp = Keypair.generate();
  const arr = Array.from(kp.secretKey);
  const out = path.join(__dirname, '..', 'devnet-keypair.json');
  fs.writeFileSync(out, JSON.stringify(arr));
  console.log('Wrote keypair to', out);

  const conn = new Connection(clusterApiUrl('devnet'), 'confirmed');
  console.log('Requesting 2 SOL airdrop to', kp.publicKey.toBase58());
  const sig = await conn.requestAirdrop(kp.publicKey, 2 * 1e9);
  await conn.confirmTransaction(sig, 'confirmed');
  console.log('Airdrop confirmed:', sig);
  console.log('PublicKey:', kp.publicKey.toBase58());
}

main().catch(e => { console.error(e); process.exit(1); });
