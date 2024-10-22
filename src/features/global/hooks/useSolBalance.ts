'use client';
import { useState, useEffect, useRef } from 'react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
// import { TOKEN_PROGRAM_ID, AccountLayout } from '@solana/spl-token';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';

const useSolBalance = (mintAddress) => {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { publicKey } = useWallet();
  const { connection } = useConnection();
  const balanceHookRef = useRef(-1);

  useEffect(() => {
    if (publicKey === null || mintAddress == '') {
      setBalance(0);
      setError(null);
      setLoading(false);
      return;
    }

    const fetchBalance = async () => {
      setLoading(true);
      setError(null);
      try {
        const balance = await connection.getBalance(publicKey);
        setBalance(balance / LAMPORTS_PER_SOL);
      } catch (error) {
        console.error(`Error getting sol balance: ${error}`);
        return null;
      } finally {
        setLoading(false);
      }
    };

    // Fetch the initial balance
    fetchBalance();

    //Remove prev wallet hook
    if (balanceHookRef.current > -1) {
      connection.removeAccountChangeListener(balanceHookRef.current);
      balanceHookRef.current = -1;
    }

    // Set up the account change listener
    balanceHookRef.current = connection.onAccountChange(publicKey, async () => {
      fetchBalance();
    });

    // Cleanup the subscription on component unmount or publicKey change
    return () => {
      if (balanceHookRef.current > -1) {
        connection.removeAccountChangeListener(balanceHookRef.current);
        balanceHookRef.current = -1;
      }
    };
  }, [mintAddress, publicKey, connection]);

  return { balance, loading, error };
};

export default useSolBalance;
