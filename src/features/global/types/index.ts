import { PublicKey } from '@solana/web3.js';
import * as anchor from '@coral-xyz/anchor';

export type ConnectEventsType = 'click' | 'switch';

export enum CONNECT_EVENTS {
  click = 'click',
  switch = 'switch'
}

export enum METAMASK_EVENTS {
  call = 'call',
  send = 'send'
}

export enum PROVIDER_EVENTS {
  disconnect = 'disconnect',
  accountsChanged = 'accountsChanged',
  chainChanged = 'chainChanged'
}

export enum CONTRACT_METHODS {
  balanceOf = 'balanceOf',
  getFee = 'getFee',
  claim = 'claim',
  safeTransferFrom = 'safeTransferFrom',
  claimEarned = 'claimEarned',
  allMyTokens = 'allMyTokens',
  allMyTokensPaginate = 'allMyTokensPaginate',
  setAccountPrivacy = 'setAccountPrivacy',
  accountMissionState = 'accountMissionState',
  getEarned = 'getEarned',
  getEarningData = 'getEarningData',
  getAttributesMany = 'getAttributesMany',
  getEarningSpeed = 'getEarningSpeed',
  buildBaseStation = 'buildBaseStation',
  upgradeTransport = 'buildTransport',
  upgradeRobotAssembly = 'buildRobotAssembly',
  upgradePowerProduction = 'buildPowerProduction',
  openLootbox = 'openLootbox',
  lastOwnedTokenURI = 'lastOwnedTokenURI',
  setLocks = 'setLocks',
  getLockedGears = 'getLockedGears',
  clnyInUsd = 'clnyInUsd',
  getCoord = 'getCoord',
  lastMintedByUser = 'lastMintedByUser',
  getNames = 'getNames',
  getTransportCondition = 'getTransportCondition',
  repairTransport = 'repairTransport'
}

export enum TOASTS_APPEARANCE {
  error = 'error',
  success = 'success'
}

export type ButtonVariantsType = 'common' | 'ghost' | 'error';

export enum SIDEBAR_ROUTES_NAMES {
  home = 'Home',
  lands = 'Lands',
  profile = 'Profile',
  play = 'Missions',
  missions = 'Missions',
  dex = 'DEX',
  market = 'Market',
  governance = 'Governance',
  referral = 'Referral',
  mining = 'Mining'
}

export interface GlobalState {
  vault: PublicKey;
  owner: PublicKey;
  feeWallet: PublicKey;
  price: anchor.BN;
}

export interface NftMetadata {
  name: string;
  symbol: string;
  description: string;
  sellerFeeBasisPoints: number;
  imageFile: string;
}

export interface NftData {
  wallet: string;
  mintAddress: string;
  position: string;
}

export interface Creator {
  address: string;
  verified: boolean;
  share: number;
}

export interface Collection {
  key: string;
  address: string;
  verified: boolean;
}

export interface Metadata {
  name: string;
  symbol: string;
  description: string;
  image: string;
}

export interface DetailMetadata {
  innerMetadata: Metadata;
  name: string;
  symbol: string;
  uri: string;
  creator: Creator[];
  tokenStandard: number;
  collection: Collection;
  updateAuthority: string;
  mintAuthority: string;
  freezeAuthority: string;
  mintAddress: string;
  owner?: string;
}
