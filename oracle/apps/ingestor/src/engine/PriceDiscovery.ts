import { Connection, PublicKey } from "@solana/web3.js";

const METADATA_PROGRAM = new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");
const JUPITER_PRICE_API = process.env.JUPITER_PRICE_API || "https://quote-api.jup.ag/v1/price";
const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

export type MintInfo = {
  decimals?: number;
  supply?: string | null;
  metadata?: { name?: string; symbol?: string; uri?: string } | null;
};

export async function getMintInfo(connection: Connection, mint: string): Promise<MintInfo> {
  const mintKey = new PublicKey(mint);
  try {
    const maj = await connection.getParsedAccountInfo(mintKey);
    const mintData = maj.value && (maj.value.data as any).parsed;
    const decimals = mintData?.info?.decimals;
    const supply = mintData?.info?.supply;

    // Try to fetch Metaplex metadata PDA
    const metadataPda = await PublicKey.findProgramAddress([
      Buffer.from("metadata"),
      METADATA_PROGRAM.toBuffer(),
      mintKey.toBuffer(),
    ], METADATA_PROGRAM);

    let metadata = null;
    try {
      const metaAcct = await connection.getAccountInfo(metadataPda[0]);
      if (metaAcct && metaAcct.data) {
        metadata = { name: undefined, symbol: undefined, uri: undefined };
      }
    } catch (e) {
      metadata = null;
    }

    return { decimals, supply, metadata };
  } catch (e) {
    return { metadata: null };
  }
}

export async function estimateUsdPrice(_connection: Connection, mint: string): Promise<number | null> {
  // Try Jupiter's quote API to estimate price in USDC. This is best-effort
  // and will return null on failure.
  try {
    const url = `${JUPITER_PRICE_API}?inputMint=${encodeURIComponent(mint)}&outputMint=${USDC_MINT}&amount=1`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const j = await res.json();
    // Jupiter price API returns { price: number } or { data: { price: number } }
    if (typeof j.price === 'number') return j.price;
    if (j?.data && typeof j.data?.price === 'number') return j.data.price;
    return null;
  } catch (e) {
    return null;
  }
}

export default { getMintInfo, estimateUsdPrice };
