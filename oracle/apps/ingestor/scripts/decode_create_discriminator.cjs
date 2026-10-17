const fs = require('fs');
const path = require('path');
const bs58 = require('bs58');

const CAPTURES = path.join(process.cwd(), 'apps/ingestor', 'pumpfun-captures.jsonl');
const sig = process.argv[2];
if (!sig) {
  console.error('Usage: node decode_create_discriminator.cjs <signature>');
  process.exit(1);
}

const PUMP = '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P';

const lines = fs.readFileSync(CAPTURES, 'utf8').split('\n');
let found = null;
for (const line of lines) {
  if (!line.trim()) continue;
  try {
    const obj = JSON.parse(line);
    if (obj.signature === sig) { found = obj; break; }
  } catch (e) {}
}

if (!found) {
  console.error('Signature not found in captures');
  process.exit(2);
}

function tryDecodeData(s) {
  try { return Buffer.from(bs58.decode(s)); } catch (e) {}
  try { return Buffer.from(s, 'base64'); } catch (e) {}
  return null;
}

const checkInstr = (instr, where) => {
  if (!instr || !instr.programId || !instr.data) return;
  if (instr.programId === PUMP) {
    const buf = tryDecodeData(instr.data);
    if (!buf) { console.log(`${where}: cannot decode data`); return; }
    console.log(`${where}: accounts=${JSON.stringify(instr.accounts || [])}`);
    console.log(`${where}: first8=${buf.slice(0,8).toString('hex')}`);
    console.log(`${where}: length=${buf.length}`);
  }
};

for (let i=0;i< (found.instructions||[]).length;i++) {
  checkInstr(found.instructions[i], `outer[${i}]`);
}

(found.innerInstructions||[]).forEach((arr, idx)=>{
  for (let j=0;j<arr.length;j++) {
    checkInstr(arr[j], `inner[${idx}][${j}]`);
  }
});
