/**
 * Secret Passphrase Vault Data Module
 *
 * Passphrases are verified against SHA-256 hashes (normalized lowercase & trimmed)
 * so secret phrases aren't exposed directly in plain text in the client bundle.
 *
 * Generate a new SHA-256 hash in Node:
 *   node -e "console.log(require('crypto').createHash('sha256').update('your-phrase').digest('hex'))"
 *
 * Sample demo passphrases:
 *   1) "obsidian-coffee-2026"
 *   2) "neural-summit-vip"
 *   3) "systems-guild-42"
 */

export interface VaultEntry {
  id: string;
  hash: string;
  plainPassphrase?: string;
  tier: string;
  title: string;
  message: string;
  offerCode: string;
  ctaLabel: string;
  ctaUrl: string;
}

export const VAULT_DATA: {
  badge: string;
  headline: string;
  description: string;
  entries: VaultEntry[];
} = {
  badge: 'Restricted Vault',
  headline: 'Enter your secret passphrase.',
  description:
    'A private gift, priority offer, or personal note unlocked exclusively for people I shared a physical passphrase with.',
  entries: [
    {
      id: 'coffee-pass',
      hash: 'e0390c8d6b4ed44a4b18eaad9c61c26144622109f7ba91d33a1972304e5a379b',
      tier: 'GIFT PASS · 01',
      title: 'Coffee & 1-on-1 Systems Architecture Chat',
      message:
        'Thanks for connecting in person! Treat yourself to a coffee on me or book a private 45-minute deep dive on ML inference, distributed backends, or career strategy.',
      offerCode: 'NILESH-COFFEE-26',
      ctaLabel: 'Claim via Email ↗',
      ctaUrl: 'mailto:nilesh@example.com?subject=Claiming%20Vault%20Pass%20(NILESH-COFFEE-26)'
    },
    {
      id: 'summit-vip',
      hash: 'ac4430490d743dca8aa05b90bc291e0071e28078010b75639c95c5a81d2cb95d',
      tier: 'PRIORITY OFFER · 02',
      title: 'Complimentary Architecture Audit & License',
      message:
        'You received my physical summit card. This key unlocks a full team license for PulseMesh Studio plus a complimentary latency/infrastructure review for your project.',
      offerCode: 'PULSEMESH-VIP-100',
      ctaLabel: 'Redeem Offer ↗',
      ctaUrl: 'mailto:nilesh@example.com?subject=Redeeming%20VIP%20Audit%20(PULSEMESH-VIP-100)'
    },
    {
      id: 'guild-note',
      hash: 'd4bf59ba191e863ef874e5fdd467ec930d868c2ea705dd4336ad5afa334cfbc9',
      tier: 'PRIVATE NOTE · 03',
      title: 'Early Access: Micro-JIT Preprint & Source',
      message:
        'Glad our paths crossed! Here is early access to my unreleased WebAssembly Micro-JIT benchmarks, raw profiling traces, and private benchmark scripts before conference submission.',
      offerCode: 'WASM-JIT-PREVIEW',
      ctaLabel: 'Request Repo Invite ↗',
      ctaUrl: 'mailto:nilesh@example.com?subject=Private%20Preprint%20Access%20(WASM-JIT-PREVIEW)'
    }
  ]
};
