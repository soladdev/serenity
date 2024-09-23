import { useWallet} from '@solana/wallet-adapter-react';

import {
    Connection,
    PublicKey,
    Transaction,
    SystemProgram,
    LAMPORTS_PER_SOL,
    TransactionInstruction,
    SYSVAR_RENT_PUBKEY,
    SYSVAR_CLOCK_PUBKEY,
    Keypair
  } from '@solana/web3.js';
  import { TOKEN_PROGRAM_ID,ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddress, createTransferInstruction, getAccountTypeOfMintType, createAssociatedTokenAccount, createAssociatedTokenAccountInstruction, TOKEN_2022_PROGRAM_ID } from '@solana/spl-token';
  
import { Program, AnchorProvider, web3, utils, Idl } from '@project-serum/anchor';
import {
    findMasterEditionPda,
    findMetadataPda,
    mplTokenMetadata,
    MPL_TOKEN_METADATA_PROGRAM_ID,
} from "@metaplex-foundation/mpl-token-metadata";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { publicKey } from "@metaplex-foundation/umi";
import { walletAdapterIdentity } from "@metaplex-foundation/umi-signer-wallet-adapters";

import { IDL, Uranus } from '../../../contracts/uranus';
import idl from '../../../contracts/uranus.json';

const RPC_URL = 'https://api.devnet.solana.com';
const connection = new Connection(RPC_URL,'confirmed');
const programID = new PublicKey(idl.metadata.address);
const opts = {
    preflightCommitment: "processed" as web3.Commitment,
};

const useSolanaWeb3 = () => {
    const wallet = useWallet();

    const getProvider = () => {
        console.log("get provider");
        const provider = new AnchorProvider(
          connection,
          wallet,
          opts
        );
        return provider;
    };

    const mintNft = async() => {
        try {
            console.log(wallet);
        if (!wallet.connected) {
            console.error('Wallet is not connected');
            return;
        }
    
        const provider = getProvider();
        const program = new Program<Uranus>(IDL, programID, provider);
        const feeWallet = new PublicKey("Bmed1qoe6u8VxmJ5p6SW77fb7LiSqWmQdTtKTz5dyh62");
        // generate the mint account
        const mint = Keypair.generate();
        console.log('mint', mint.publicKey.toBase58())
        const nftTokenAccount = await getAssociatedTokenAddress(
          mint.publicKey,
          wallet.publicKey
        );
    
        // Derive the associated token address account for the mint
        const associatedTokenAccount = await getAssociatedTokenAddress(
          mint.publicKey,
          wallet.publicKey
        );
    
        const umi = createUmi("https://api.devnet.solana.com")
          .use(walletAdapterIdentity(wallet))
          .use(mplTokenMetadata());
    
        // derive the metadata account
        let metadataAccount = findMetadataPda(umi, {
          mint: publicKey(mint.publicKey),
        })[0];
    
        //derive the master edition pda
        let masterEditionAccount = findMasterEditionPda(umi, {
          mint: publicKey(mint.publicKey),
        })[0];
    
        const metadata = {
          name: "Basic Uranus",
          symbol: "Uranus",
          uri: "https://raw.githubusercontent.com/687c/solana-nft-native-client/main/metadata.json",
        };
    
        const rentSysvar = web3.SYSVAR_RENT_PUBKEY;

        const [globalStateAccount, globalStateBump] = await web3.PublicKey.findProgramAddress(
            [Buffer.from("GLOBAL-STATE-SEED")],
            program.programId
        );
      
        const  [vaultAccount, vaultBump] = await web3.PublicKey.findProgramAddress(
            [Buffer.from("VAULT-SEED")],
            program.programId
        );
        console.log('called')
        try{
          const tx = await program.methods
          .mintNft(metadata.name, metadata.symbol, metadata.uri)
          .accounts({
            user: wallet.publicKey,
            globalState: globalStateAccount,
            vault: vaultAccount,
            feeWallet: feeWallet,
            nftMint: mint.publicKey,
            userNftTokenAccount:associatedTokenAccount,
            nftMetadataAccount:metadataAccount,
            nftMasterEditionAccount:masterEditionAccount,
            tokenProgram:TOKEN_PROGRAM_ID,
            associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
            tokenMetadataProgram: MPL_TOKEN_METADATA_PROGRAM_ID,
            systemProgram: SystemProgram.programId,
            rent: rentSysvar
          })
          .signers([mint])
          .rpc()
          console.log("tx->", tx);
        }catch(err){
          console.log('err', err)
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
    }

    return {
        mintNft
    }
}

export default useSolanaWeb3;