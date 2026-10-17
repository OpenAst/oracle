const fs = require('fs');
const path = require('path');
const bs58 = require('bs58');

const SIG = process.argv[2];
if (!SIG) {
  console.error('Usage: node decode_capture_discriminators.cjs <signature>');
  process.exit(2);
}

const CAPTURES = path.join(process.cwd(), 'apps/ingestor', 'pumpfun-captures.jsonl');
if (!fs.existsSync(CAPTURES)) {
  console.error('captures file not found:', CAPTURES);
  process.exit(1);
}

function tryDecode(token) {
  try { const buf = Buffer.from(token, 'base64'); if (buf.length >= 8) return buf; } catch (e) {}
  try { const buf = Buffer.from(bs58.decode(token)); if (buf.length >= 8) return buf; } catch (e) {}
  return null;
}

const lines = fs.readFileSync(CAPTURES, 'utf8').split('\n');
for (const line of lines) {
  if (!line.trim()) continue;
  let obj; try { obj = JSON.parse(line); } catch (e) { continue; }
  if (obj.signature !== SIG) continue;

  const logs = obj.logs || obj.logMessages || [];
  let found = false;
  for (const log of logs) {
    const m = log.match(/^Program data:\s*(.+)$/);
    if (!m) continue;
    const token = m[1].trim();
    const buf = tryDecode(token);
    if (!buf) continue;
    console.log('program-data token (len=' + buf.length + '):', token.slice(0,60) + (token.length>60?'...':''));
    console.log('discriminator hex:', buf.slice(0,8).toString('hex'));
    found = true;
  }
  if (!found) console.error('No Program data: entries with decodable tokens for this signature');
  process.exit(found?0:1);
}

console.error('Signature not found in captures file');
process.exit(1);
