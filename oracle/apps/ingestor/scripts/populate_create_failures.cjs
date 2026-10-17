const fs = require('fs');
const path = require('path');
const readline = require('readline');
const bs58 = require('bs58');
const { Connection, PublicKey } = require('@solana/web3.js');

const OUT_DIR = path.join(process.cwd(), 'apps', 'ingestor');
const CAPTURES_FILE = path.join(OUT_DIR, 'pumpfun-captures.jsonl');
const OUT_FILE = path.join(OUT_DIR, 'pumpfun-create-failures.jsonl');

// Pump.fun and Token program ids (hard-coded to avoid importing TS config)
const PUMP_FUN = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';
const TOKEN_PROG = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';

// Discriminator for CREATE discovered earlier
const CREATE_DISCRIM = '28bdc951c6f52b38';

const RPC = process.env.RPC_URL || 'https://api.mainnet-beta.solana.com';
const DELAY_MS = parseInt(process.env.DELAY_MS || '200', 10);
const MAX_LINES = process.env.MAX_LINES ? parseInt(process.env.MAX_LINES, 10) : Infinity;

if (!fs.existsSync(CAPTURES_FILE)) {
  console.error('captures file not found:', CAPTURES_FILE);
  process.exit(1);
}

const connection = new Connection(RPC, 'confirmed');

function logsContainCreate(logs) {
  if (!Array.isArray(logs)) return false;
  let current = null;
  for (const l of logs) {
    const im = l.match(/^Program ([1-9A-HJ-NP-Za-km-z]+) (invoke|consumed|success|failed)/);
    if (im) { current = im[1]; continue; }
    const fm = l.match(/^Program ([1-9A-HJ-NP-Za-km-z]+) log: (.*)$/);
    if (fm) {
      const prog = fm[1]; const msg = fm[2];
      if (prog === PUMP_FUN && (msg === 'Instruction: Create' || msg.includes('Create'))) return true;
      continue;
    }
    if (l.startsWith('Program log: ')) {
      if (current === PUMP_FUN) {
        const msg = l.replace('Program log: ', '');
        if (msg === 'Instruction: Create' || msg.includes('Create')) return true;
      }
    }
  }
  return false;
}

async function verifyMint(mint) {
  try {
    const info = await connection.getAccountInfo(new PublicKey(mint));
    if (!info) return { ok: false, reason: 'mint-not-found' };
    if (info.owner.toBase58() !== TOKEN_PROG) {
      return { ok: false, reason: 'mint-owner-mismatch', acc: { owner: info.owner.toBase58(), lamports: info.lamports, dataLength: info.data.length } };
    }
    return { ok: true };
  } catch (e) {
    const msg = String(e || '');
    return { ok: false, reason: 'verification-error', error: msg };
  }
}

async function processLine(line, counters) {
  if (!line) return;
  let summary;
  try {
    summary = JSON.parse(line);
  } catch (e) {
    counters.invalid += 1;
    return;
  }

  // quick filter
  if (!Array.isArray(summary.programs) || !summary.programs.includes(PUMP_FUN)) return;

  const isCreateByLog = logsContainCreate(summary.logs || []);

  // scan instructions for Pump.fun discriminator
  const instructions = [ ...(summary.instructions || []), ...((summary.innerInstructions || []).flat()) ];
  let isCreateByDisc = false;
  let pumpInstr = null;
  for (const inst of instructions) {
    if (!inst || !inst.programId) continue;
    const pid = typeof inst.programId === 'string' ? inst.programId : (inst.programId.toBase58 ? inst.programId.toBase58() : null);
    if (pid !== PUMP_FUN) continue;
    // data may be base58
    if (inst.data) {
      try {
        const bytes = bs58.decode(inst.data);
        if (bytes.length >= 8) {
          const disc = Buffer.from(bytes.slice(0,8)).toString('hex');
          if (disc === CREATE_DISCRIM) {
            isCreateByDisc = true;
            pumpInstr = inst;
            break;
          }
        }
      } catch (e) {
        // ignore
      }
    }
    // fallback: if no data but logs matched, capture this inst
    if (isCreateByLog && !pumpInstr) {
      pumpInstr = inst;
    }
  }

  if (!isCreateByLog && !isCreateByDisc) return;

  // ensure we have the pump instruction to extract accounts
  if (!pumpInstr) return;

  const accounts = pumpInstr.accounts || [];
  const mint = accounts[1] || null;
  const creator = accounts[14] || null;
  if (!mint || !creator) {
    counters.missingAccounts += 1;
    return;
  }

  // verify mint
  const verification = await verifyMint(mint);
  if (verification.ok) {
    counters.verified += 1;
    return;
  }

  // record failure
  const rec = {
    ts: new Date().toISOString(),
    signature: summary.signature,
    mint,
    creator,
    details: verification,
    logs: (summary.logs || []).slice(-20),
  };

  fs.appendFileSync(OUT_FILE, JSON.stringify(rec) + '\n');
  counters.failures += 1;
}

async function run() {
  console.log('RPC used:', RPC);
  console.log('Reading captures from', CAPTURES_FILE);
  const rl = readline.createInterface({ input: fs.createReadStream(CAPTURES_FILE), crlfDelay: Infinity });
  const counters = { lines: 0, failures: 0, verified: 0, invalid: 0, missingAccounts: 0 };

  for await (const line of rl) {
    counters.lines += 1;
    await processLine(line, counters);
    if (counters.lines % 100 === 0) {
      console.log(`processed ${counters.lines}, failures=${counters.failures}, verified=${counters.verified}`);
    }
    if (counters.lines >= MAX_LINES) break;
    await new Promise(r => setTimeout(r, DELAY_MS));
  }

  console.log('done', counters);
}

run().catch(e => { console.error('scan failed', e); process.exit(1); });
