import { ComputeBudgetProgram, PublicKey } from '@solana/web3.js';
import * as anchor from '@coral-xyz/anchor';

import { GLOBAL_STATE_SEED, VAULT_SEED } from '../constants';
import { GlobalState } from '../types';

export const findGlobalStatePda = (programId: PublicKey) => {
  const [globalState] = PublicKey.findProgramAddressSync(
    [Buffer.from(GLOBAL_STATE_SEED)],
    programId
  );
  return globalState;
};

export const getGlobalState = async (program: anchor.Program) => {
  const globalState = findGlobalStatePda(program.programId);
  const globalPoolData = await program.account.globalState.fetch(globalState);

  return {
    key: globalState,
    data: globalPoolData as unknown as GlobalState
  };
};

export const findVaultPda = (programId: PublicKey) => {
  const [vault] = PublicKey.findProgramAddressSync(
    [Buffer.from(VAULT_SEED)],
    programId
  );
  return vault;
};

export const getGasIxs = () => {
  const updateCpIx = ComputeBudgetProgram.setComputeUnitPrice({
    microLamports: Math.floor(5_000_000)
  });
  const updateCuIx = ComputeBudgetProgram.setComputeUnitLimit({
    units: Math.floor(200_000)
  });
  return [updateCpIx, updateCuIx];
};
