import { NETWORK_DATA } from '@root/settings';
import { CURRENT_CHAIN } from '@root/settings/chains';

export const METHODS_LABELS = {
  landClaim: 'Land Plots claiming',
  landSharing: 'Land sharing',
  accountMissionState: 'Account publicity status',
  landTransfer: (tokenId: string) => `Land Plot #${tokenId} transfer`,
  partialClaim: (part: number, partsCount: number) =>
    `Collecting: [${part} of ${partsCount}]`,
  gearOpen: 'Gear opening',
  getUserGears: 'Getting gears list',
  getLastOwnedToken: 'Getting last owned token URI',
  setGearLocks: 'Locking active gears',
  repairTransport: 'Repair transport',
  getTransportCondition: 'Get transport condition'
};

export const BUNCH_SIZE = 60;

export const LOCAL_STORAGE_KEYS = {
  selectedAvatar: 'selectedAvatar',
  referralAddress: 'referralAddress',
  avatarSuggested: 'avatarSuggested',
  activatedQuest: (address: string) => `${address}-isQuestsActivated`
};

export const GAP_TEXT = ' ';

export const ADD_ETH_REQUEST_PAYLOAD = (chainId: string) => ({
  chainId,
  chainName: CURRENT_CHAIN.name,
  rpcUrls: [NETWORK_DATA.RPC],
  blockExplorerUrls: [CURRENT_CHAIN.explorer],
  nativeCurrency: {
    name: CURRENT_CHAIN.ticker,
    symbol: CURRENT_CHAIN.ticker,
    decimals: 18
  }
});

export const BALANCE_CHECKER_INTERVAL = 40000 * Math.random() + 40000;
export const EARNED_AMOUNT_CHECK_TICK = 1000 * (24 * 60 * 60) * 0.01;
export const LAND_STATS_CHECK_TICK = 20000 * Math.random() + 20000;
export const SPEED_STAT_CHECK_TICK = 1000 * (24 * 60 * 60) * 0.0001;
export const CLNY_PRICE_CHECK_TICK = 10000;

export const LINKS = {
  harmony: {
    colonyGuide: 'https://guide.marscolony.io/get-started/what-is-mars-colony',
    nftKey: 'https://nftkey.app/collections/martiancolonists/',
    lands: 'https://nftkey.app/collections/marscolony/',
    governance: 'https://snapshot.org/#/xclny.eth'
  },
  polygon: {
    colonyGuide: 'https://guide.marscolony.io/get-started/what-is-mars-colony',
    nftKey: 'https://nftkey.app/collections/martiancolonists/',
    governance: 'https://snapshot.org/#/marscolonyio.eth'
  }
};

export const MOBILE_BREAKPOINT = 630;

export const LOADING_TEXT = 'Loading...';

export const YOUTUBE_FRAME_DIMENSIONS = {
  width: '520',
  height: '292'
};

export const MUSIC_INFO: Array<{
  trackName: string;
  trackLink: string;
  musicPromoted: string;
  creativeAttribute: string;
  creativeAttributeLink: string;
  file_name: string;
}> = [
  {
    file_name: '/music/mars_1.mp3',
    trackName: 'JOURNEY TO MARS by Free Music',
    trackLink: 'https://soundcloud.com/fm_freemusic',
    musicPromoted: 'https://www.free-stock-music.com',
    creativeAttribute: 'Creative Commons Attribution 3.0 Unported License',
    creativeAttributeLink:
      'https://creativecommons.org/licenses/by/3.0/deed.en_US'
  },
  {
    file_name: '/music/mars_2.mp3',
    trackName: 'Approaching Mars by Arthur Vyncke',
    trackLink: 'https://soundcloud.com/arthurvost',
    musicPromoted: 'https://www.free-stock-music.com',
    creativeAttribute: 'Creative Commons Attribution-ShareAlike 3.0 Unported',
    creativeAttributeLink:
      'https://creativecommons.org/licenses/by-sa/3.0/deed.en_US'
  }
];

export const PROFESSION_RARITY = [
  { key: 'Profession', value: 'Miner', label: 'Profession (Miner)' },
  { key: 'Profession', value: 'Programmer', label: 'Profession (Programmer)' },
  { key: 'Profession', value: 'Scientist', label: 'Profession (Scientist)' },
  { key: 'Profession', value: 'Technician', label: 'Profession (Technician)' },
  { key: 'Background', value: 'Cadet Blue: Common', label: 'Rarity (Common)' },
  { key: 'Background', value: 'Explorer Purple: Rare', label: 'Rarity (Rare)' },
  {
    key: 'Background',
    value: 'Atlas Red: Legendary',
    label: 'Rarity (Legendary)'
  }
];

export const API_CALL_METHODS = {
  post: 'POST',
  get: 'GET'
};

export const COMMON_POST_PAYLOAD = {
  method: API_CALL_METHODS.post,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  }
};

export const REACT_APP_MIXPANEL_TOKEN = process.env.REACT_APP_MIXPANEL_TOKEN;
export const REACT_APP_BALANCE_CHECK_AVAILABLE =
  process.env.REACT_APP_BALANCE_CHECK_AVAILABLE;
export const REACT_APP_LIGHT = process.env.REACT_APP_LIGHT;
export const REACT_APP_NODE_ENV = process.env.REACT_APP_NODE_ENV;
export const REACT_APP_INFURA_ID = process.env.REACT_APP_INFURA_ID;
export const REACT_APP_NETWORK = process.env.REACT_APP_NETWORK;
export const REACT_APP_VERSION = process.env.REACT_APP_VERSION;
export const REACT_APP_PUBLIC_URL = process.env.REACT_APP_PUBLIC_URL;
export const REACT_APP_RPC_URL = process.env.REACT_APP_RPC_URL;
export const REACT_APP_RPC_URL_DEV = process.env.REACT_APP_RPC_URL_DEV;
console.log('🚀 ~ REACT_APP_RPC_URL_DEV:', REACT_APP_RPC_URL_DEV);
export const REACT_APP_GENERATE_SOURCEMAP =
  process.env.REACT_APP_GENERATE_SOURCEMAP;
export const REACT_APP_FEE_WALLET = process.env.REACT_APP_FEE_WALLET;
export const GLOBAL_STATE_SEED = 'GLOBAL-STATE-SEED';
export const VAULT_SEED = 'VAULT-SEED';

export const PROGRAM_ID = '9XU7fRQAerWbwxXAem8gH8PBtzVijDa2k2d8QgtUyc1A';

export const NETWORK = 'mainnet-beta';

export const REACT_APP_BASE_URL = process.env.REACT_APP_BASE_URL;
console.log('🚀 ~ BASE_URL:', REACT_APP_BASE_URL);
