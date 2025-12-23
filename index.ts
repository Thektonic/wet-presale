import fs from "fs";
import {
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  sendAndConfirmTransactionFactory,
  pipe,
  createTransactionMessage,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  appendTransactionMessageInstruction,
  signTransactionMessageWithSigners,
  getSignatureFromTransaction,
  getProgramDerivedAddress,
  getAddressEncoder,
  type KeyPairSigner,
  createKeyPairSignerFromPrivateKeyBytes,
  address,
} from "@solana/kit";
import { SYSTEM_PROGRAM_ADDRESS } from "@solana-program/system";
import * as presaleProgram from "./clients/js/src/generated/index";
import path from "node:path";
import { getAssociatedTokenAccountAddress } from "gill/programs";
import { BN } from "bn.js";

// Load authority wallet from file
async function loadWallet(): Promise<KeyPairSigner> {
  const walletPath = path.join(__dirname, "wallets/authority.json");
  const secretKey = JSON.parse(fs.readFileSync(walletPath, "utf-8"));
  const keypair = await createKeyPairSignerFromPrivateKeyBytes(
    Uint8Array.from(secretKey.slice(0, 32))
  );
  return keypair;
}
(async () => {
  // Establish connection to Solana cluster
  const httpProvider = "://api.mainnet-beta.solana.com";
  const rpc = createSolanaRpc("https" + httpProvider);
  const rpcSubscriptions = createSolanaRpcSubscriptions("wss" + httpProvider);

  // Generate signers
  const signer = await loadWallet();

  console.log("signer: ", signer.address);
  const eventAuthority = address(
    "7fPLVKP7zpTimvPZpVyVtwSk6Pjg894ESYfashmS48C8"
  );
  const program = address("presSVxnf9UU8jMxhgSMqaRwNiT36qeBdNeTRKjTdbj");
  const quoteTokenVault = address(
    "G1CGGeb3RyTdg4KwaFLSYSqMmvt6QEZadgCaxUoqtWRB"
  );
  const quoteMint = address("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v");
  const presale = address("8DcLpDaStJ35nkG789TqR2eExZRR9VbbJzZKwLHdo14T");
  const payerQuoteToken = await getAssociatedTokenAccountAddress(
    quoteMint,
    signer.address
  );
  const escrow = (
    await getProgramDerivedAddress({
      programAddress: presaleProgram.PRESALE_PROGRAM_ADDRESS,
      seeds: [
        Buffer.from("escrow"),
        getAddressEncoder().encode(presale),
        getAddressEncoder().encode(signer.address),
        new BN(0).toArrayLike(Buffer, "le", 1),
      ],
    })
  )[0];

  // Create Deposit transaction using generated client
  const createEscrowIx =
    presaleProgram.getCreatePermissionlessEscrowInstruction({
      presale,
      escrow,
      owner: signer.address,
      payer: signer,
      systemProgram: SYSTEM_PROGRAM_ADDRESS,
      eventAuthority,
      program,
    });
  const depositIx = presaleProgram.getDepositInstruction({
    presale,
    escrow,
    payer: signer,
    eventAuthority,
    program,
    maxAmount: 2000 * 1e6,
    payerQuoteToken,
    quoteMint,
    quoteTokenVault,
    remainingAccountInfo: { slices: [] },
  });

  const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();
  const tx = pipe(
    createTransactionMessage({ version: 0 }),
    (tx) => setTransactionMessageFeePayer(signer.address, tx),
    (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
    (tx) => appendTransactionMessageInstruction(createEscrowIx, tx),
    (tx) => appendTransactionMessageInstruction(depositIx, tx)
  );

  // Sign and send transaction
  const signedTransaction = await signTransactionMessageWithSigners(tx);
  const sendAndConfirmTransaction = sendAndConfirmTransactionFactory({
    rpc,
    rpcSubscriptions,
  });

  await sendAndConfirmTransaction(signedTransaction, {
    commitment: "confirmed",
  });

  const signature = getSignatureFromTransaction(signedTransaction);
  console.log("Transaction signature:", signature);
})().then();
