const fs = require('fs');
const path = require('path');
const bs58 = require('bs58');

const CAPTURES = path.join(process.cwd(), 'pumpfun-captures.jsonl');
const outPath = path.join(process.cwd(), 'pumpfun-discriminators.json');

function tryDecode(token) {
  // try base64
  try {
    const buf = Buffer.from(token, 'base64');
    if (buf.length >= 8) return buf;
  } catch (e) {}

  // try bs58
  try {
    const buf = Buffer.from(bs58.decode(token));
    if (buf.length >= 8) return buf;
  } catch (e) {}

  return null;
}

if (!fs.existsSync(CAPTURES)) {
  console.error('Capture file not found:', CAPTURES);
  process.exit(1);
}

const counts = {};
let total = 0;

const rl = fs.readFileSync(CAPTURES, 'utf8').split('\n');
for (const line of rl) {
  if (!line.trim()) continue;
  let obj;
  try {
    obj = JSON.parse(line);
  } catch (e) {
    continue;
  }

  const logs = obj.logs || obj.logMessages || [];
  for (const log of logs) {
    const m = log.match(/^Program data:\s*(.+)$/);
    if (!m) continue;
    const token = m[1].trim();
    const buf = tryDecode(token);
    if (!buf) continue;
    const disc = buf.slice(0, 8).toString('hex');
    counts[disc] = (counts[disc] || 0) + 1;
    total++;
  }
}

const sorted = Object.entries(counts).sort((a,b)=>b[1]-a[1]);
const result = { total, counts: sorted };
fs.writeFileSync(outPath, JSON.stringify(result, null, 2));
console.log('Done. total tokens with >=8 bytes:', total);
console.log('Top discriminators:', sorted.slice(0,10));
console.log('Saved to', outPath);
