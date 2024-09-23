import React, { ReactNode, createContext, useContext, useEffect } from 'react';
// import { WalletName } from '@solana/wallet-adapter-base'
import { Connection, } from '@solana/web3.js';
import { useWallet} from '@solana/wallet-adapter-react';
// import { SolflareWalletName } from '@solana/wallet-adapter-solflare';



export const WalletContext:React.Context<{
  wallet: any;
  connection: any;
}> = createContext({wallet:{}, connection:{}});

export const WalletContextProvider = ({ children }:{children: ReactNode}) => { 
  const wallet = useWallet();
  const RPC_URL = process.env.NODE_ENV === "production" ? process.env.REACT_APP_RPC_URL!: process.env.REACT_APP_RPC_URL_DEV!;

  const connection = new Connection(RPC_URL); // Or mainnet-beta
  useEffect(()=>{
    wallet.select('Phantom' as any)
    // wallet.select(SolflareWalletName)
  },[])
  return(
    <WalletContext.Provider value={{wallet, connection}}>
      {children}
    </WalletContext.Provider>
  )
};

export const useWalletHook = () => {
  const context = useContext(WalletContext)
  const wallet = context.wallet
  const connection: Connection = context.connection
  return ({wallet, connection})
}