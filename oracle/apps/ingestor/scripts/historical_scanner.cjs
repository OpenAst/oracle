const fs = require('fs');
const path = require('path');
const fetch = global.fetch || require('node-fetch');

const RPC = process.argv[2] || process.env.RPC_URL;
const SIG_FILE = process.argv[3] || 'signatures.txt';
const OUT = path.join(process.cwd(), 'apps/ingestor', 'pumpfun-captures.jsonl');
const PUMP = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';
const DELAY = parseInt(process.env.DELAY_MS || '600');

if (!RPC) {
  console.error('Usage: node historical_scanner.cjs <rpcUrl> [signaturesFile]');
  process.exit(1);
}

if (!fs.existsSync(SIG_FILE)) {
  console.error('Signatures file not found:', SIG_FILE);
  process.exit(2);
}

const sigs = fs.readFileSync(SIG_FILE, 'utf8').split('\n').filter(Boolean);

async function getParsed(sig) {
  const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getParsedTransaction', params: [sig, { maxSupportedTransactionVersion: 0 }] });
  const res = await fetch(RPC, { method: 'POST', body, headers: { 'Content-Type': 'application/json' } });
  if (res.status === 429) throw new Error('429');
  return res.json();
}

function logsContainCreate(parsed) {
  const logs = (parsed && parsed.meta && parsed.meta.logMessages) || [];
  let current = null;
  for (const l of logs) {
    const im = l.match(/^Program ([1-9A-HJ-NP-Za-km-z]+) (invoke|consumed|success|failed)/);
    if (im) { current = im[1]; continue; }
    const fm = l.match(/^Program ([1-9A-HJ-NP-Za-km-z]+) log: (.*)$/);
    if (fm) {
      const prog = fm[1]; const msg = fm[2];
      if (prog === PUMP && (msg === 'Instruction: Create' || msg.includes('Create'))) return true;
      continue;
    }
    if (l.startsWith('Program log: ')) {
      if (current === PUMP) {
        const msg = l.replace('Program log: ', '');
        if (msg === 'Instruction: Create' || msg.includes('Create')) return true;
      }
    }
  }
  return false;
}

(async ()=>{
  for (const sig of sigs) {
    try {
      const j = await getParsed(sig);
      if (j.result && logsContainCreate(j.result)) {
        fs.appendFileSync(OUT, JSON.stringify(j.result) + '\n');
        console.log('Found CREATE:', sig);
      }
    } catch (e) {
      if (e.message === '429') {
        console.error('429 received, backing off 5s');
        await new Promise(r=>setTimeout(r, 5000));
      } else {
        console.error('Error for', sig, e.message || e);
      }
    }
    await new Promise(r=>setTimeout(r, DELAY));
  }
  console.log('done');
})();
