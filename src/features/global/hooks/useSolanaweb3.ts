import { useWallet } from '@solana/wallet-adapter-react';

import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
  TransactionInstruction,
  SYSVAR_RENT_PUBKEY,
  SYSVAR_CLOCK_PUBKEY,
  Keypair,
  sendAndConfirmTransaction
} from '@solana/web3.js';
import {
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
  createTransferInstruction,
  getAccountTypeOfMintType,
  createAssociatedTokenAccount,
  createAssociatedTokenAccountInstruction,
  TOKEN_2022_PROGRAM_ID
} from '@solana/spl-token';
import * as anchor from '@coral-xyz/anchor';

import {
  Program,
  AnchorProvider,
  web3,
  utils,
  Idl
} from '@project-serum/anchor';
import {
  findMasterEditionPda,
  findMetadataPda,
  mplTokenMetadata,
  MPL_TOKEN_METADATA_PROGRAM_ID
} from '@metaplex-foundation/mpl-token-metadata';
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { publicKey } from '@metaplex-foundation/umi';
import { walletAdapterIdentity } from '@metaplex-foundation/umi-signer-wallet-adapters';

import { IDL, Uranus } from '../../../contracts/uranus';
import {
  REACT_APP_FEE_WALLET,
  NETWORK,
  PROGRAM_ID,
  REACT_APP_RPC_URL_DEV
} from '../constants';
import { getGasIxs, getGlobalState } from '../utils/contract';
import { toast } from 'react-toastify';
import { uploadMetadata } from '../utils/metadata';
import { Metaplex } from '@metaplex-foundation/js';

const connection = new Connection(REACT_APP_RPC_URL_DEV, 'confirmed');
const opts = {
  preflightCommitment: 'processed' as web3.Commitment
};

interface NftLink {
  txId: string;
  mintAddress: string;
}
let provider: anchor.Provider = null;

const useSolanaWeb3 = () => {
  const wallet = useWallet();

  // const getProvider = () => {
  //   console.log('get provider');
  //   provider = new AnchorProvider(connection, wallet, opts);
  //   return provider;
  // };

  anchor.setProvider(
    new anchor.AnchorProvider(connection, wallet, {
      skipPreflight: true,
      commitment: 'confirmed'
    })
  );
  provider = anchor.getProvider();

  const mintNft = async (): Promise<NftLink | null> => {
    try {
      // const provider = getProvider();
      const programId = new anchor.web3.PublicKey(PROGRAM_ID);

      const program = new anchor.Program(IDL as anchor.Idl, programId);
      const globalData = await getGlobalState(program);

      // const feeWallet = new PublicKey(FEE_WALLET);
      console.log('🚀 ~ mintNft ~ FEE_WALLET:', REACT_APP_FEE_WALLET);
      // generate the mint account
      const mint = Keypair.generate();
      console.log('mint', mint.publicKey.toBase58());
      const nftTokenAccount = await getAssociatedTokenAddress(
        mint.publicKey,
        wallet.publicKey
      );

      const umi = createUmi(REACT_APP_RPC_URL_DEV)
        .use(walletAdapterIdentity(wallet))
        .use(mplTokenMetadata());

      // derive the metadata account
      let metadataAccount = findMetadataPda(umi, {
        mint: publicKey(mint.publicKey)
      })[0];

      //derive the master edition pda
      let masterEditionAccount = findMasterEditionPda(umi, {
        mint: publicKey(mint.publicKey)
      })[0];

      const metadata = {
        name: 'Basic Uranus',
        symbol: 'Uranus',
        uri: 'https://raw.githubusercontent.com/687c/solana-nft-native-client/main/metadata.json'
      };

      // const metaplex = Metaplex.make(connection, { cluster: NETWORK }).use(keypairIdentity(user)).use(bundlrStorage({
      //   address: 'https://node1.bundlr.network',
      //   // address: 'https://devnet.bundlr.network',
      //   providerUrl: RPC,
      //   timeout: 60000,
      // }));

      // const uri = await uploadMetadata(metaplex, nftData[0])

      // const rentSysvar = web3.SYSVAR_RENT_PUBKEY;
      console.log({
        user: wallet.publicKey.toBase58(),
        globalState: globalData.key.toBase58(),
        vault: globalData.data.vault.toBase58(),
        feeWallet: globalData.data.feeWallet.toBase58(),
        nftMint: mint.publicKey.toBase58(),
        userNftTokenAccount: nftTokenAccount.toBase58(),
        nftMetadataAccount: metadataAccount,
        nftMasterEditionAccount: masterEditionAccount,
        tokenProgram: TOKEN_PROGRAM_ID,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        tokenMetadataProgram: MPL_TOKEN_METADATA_PROGRAM_ID,
        systemProgram: SystemProgram.programId
      });

      try {
        const ix = await program.methods
          .mintNft(metadata.name, metadata.symbol, metadata.uri)
          .accounts({
            user: wallet.publicKey,
            globalState: globalData.key,
            vault: globalData.data.vault,
            feeWallet: globalData.data.feeWallet,
            nftMint: mint.publicKey,
            userNftTokenAccount: nftTokenAccount,
            nftMetadataAccount: metadataAccount,
            nftMasterEditionAccount: masterEditionAccount,
            tokenProgram: TOKEN_PROGRAM_ID,
            associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
            tokenMetadataProgram: MPL_TOKEN_METADATA_PROGRAM_ID,
            systemProgram: SystemProgram.programId
            // rent: rentSysvar
          })
          .instruction();
        const tx = new Transaction().add(...getGasIxs(), ix);
        const { blockhash } = await connection.getLatestBlockhash();
        tx.recentBlockhash = blockhash;
        tx.feePayer = wallet.publicKey;
        tx.sign(mint);

        if (wallet.signTransaction) {
          const signedTx = await wallet.signTransaction(tx);

          const txId = await connection.sendRawTransaction(
            signedTx.serialize(),
            {
              // skipPreflight: true,
              maxRetries: 3,
              preflightCommitment: 'confirmed'
            }
          );
          // const txId = await sendAndConfirmTransaction(connection,
          //   signedTx.serialize(), [mint],
          //   {
          //     skipPreflight: true,
          //     maxRetries: 3,
          //     preflightCommitment: 'confirmed'
          //   }
          // );
          return {
            mintAddress: mint.publicKey.toBase58(),
            txId
          };
        }
      } catch (err) {
        console.log('err', err);
        return null;
      }

      // const tx = await program.rpc.mintNft(
      //   metadata.name,
      //   metadata.symbol,
      //   metadata.uri,
      //   {
      //     accounts: {
      //       user: wallet.publicKey,
      //       globalState: globalStateAccount,
      //       vault: vaultAccount,
      //       feeWallet: feeWallet,
      //       nftMint: mint.publicKey,
      //       userNftTokenAccount:associatedTokenAccount,
      //       nftMetadataAccount:metadataAccount,
      //       nftMasterEditionAccount:masterEditionAccount,
      //       tokenProgram:TOKEN_PROGRAM_ID,
      //       associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
      //       tokenMetadataProgram: MPL_TOKEN_METADATA_PROGRAM_ID,
      //       systemProgram: SystemProgram.programId,
      //       rent: rentSysvar
      //     },
      //   }
      // );
    } catch (error) {
      console.log(error);
    }
  };

  return {
    mintNft
  };
};

export default useSolanaWeb3;
