# wet-presale

A TypeScript client for interacting with Meteora's Presale program on Solana mainnet. This tool allows users to create escrows and deposit USDC into presale campaigns.

## Features

- Create permissionless escrow accounts for presale participation
- Deposit USDC into presale campaigns
- Uses Solana Kit (`@solana/kit`) for modern transaction handling
- Generated TypeScript client from the Presale program IDL via Codama

## Prerequisites

- [Bun](https://bun.sh) v1.2.22 or later
- A Solana wallet with SOL for transaction fees
- USDC tokens for deposits

## Installation

```bash
bun install
```

## Configuration

1. Create a `wallets/` directory in the project root
2. Add your authority wallet as `wallets/authority.json` (Solana keypair format - array of 64 bytes)

## Usage

### Deposit into Presale

Run the main script to create an escrow and deposit USDC:

```bash
bun run index.ts
```

This will:
1. Load your wallet from `wallets/authority.json`
2. Create a permissionless escrow account (PDA derived from presale + owner + index)
3. Deposit USDC (default: 2000 USDC) into the presale

### Utility Scripts

**Find Escrow PDA Index** - Search for a specific escrow PDA by iterating through indices:

```bash
bun run metLaboratory.ts
```

## Project Structure

```
wet-presale/
├── index.ts              # Main deposit script
├── metLaboratory.ts      # PDA finder utility
├── clients/js/           # Generated TypeScript client
│   └── src/generated/    # Codama-generated program bindings
├── presale-idl.json      # Presale program IDL
├── codama.json           # Codama configuration
└── wallets/              # Wallet files (gitignored)
```

## Regenerating the Client

To regenerate the TypeScript client from the IDL:

```bash
npx codama generate codama.json
```

## Program Addresses

| Name | Address |
|------|---------|
| Presale Program | `presSVxnf9UU8jMxhgSMqaRwNiT36qeBdNeTRKjTdbj` |
| USDC Mint | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` |

## Dependencies

- `@solana/kit` - Modern Solana SDK
- `gill` - Solana utilities (token accounts, etc.)
- `bn.js` - Big number handling
- `@codama/renderers-js` - TypeScript client generation from IDL
