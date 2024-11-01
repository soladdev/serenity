import { Metaplex, toMetaplexFile } from '@metaplex-foundation/js';
import * as fs from 'fs';
import { DetailMetadata, NftMetadata } from '../types';
import { REACT_APP_RPC_URL_DEV } from '../constants';
import { Connection, PublicKey } from '@solana/web3.js';
import { toast } from 'react-toastify';

const connection = new Connection(REACT_APP_RPC_URL_DEV, 'confirmed');
const METAPLEX = Metaplex.make(connection);

export async function uploadMetadata(
  metaplex: Metaplex,
  nftData: NftMetadata
): Promise<string> {
  // file to buffer
  const buffer = fs.readFileSync(nftData.imageFile);

  // buffer to metaplex file
  const file = toMetaplexFile(buffer, nftData.imageFile);

  // upload image and get image uri
  const imageUri = await metaplex.storage().upload(file);
  // const imageUri = "https://ik.imagekit.io/u92vdglg9/spritebox/dracula.png";
  console.log('image uri:', imageUri);

  // upload metadata and get metadata uri (off chain metadata)
  const { uri } = await metaplex.nfts().uploadMetadata({
    name: nftData.name,
    symbol: nftData.symbol,
    description: nftData.description,
    seller_fee_basis_points: nftData.sellerFeeBasisPoints,
    external_url: '',
    properties: {
      files: [
        {
          uri: imageUri,
          type: 'image/jpg'
        }
      ],
      category: 'image',
      creators: [
        {
          address: 'UUQDyocFoN4tpBTp2gAWVBQ9X1tjG49Vdu6xcTu6xQv',
          share: 100
        }
      ]
    },
    image: imageUri
  });

  console.log('metadata uri:', uri);
  return uri;
}

// const fetchNFTMetadata = async (uri: string): Promise<any> => {
//   const metadataRes = await fetch(uri);
//   if (!metadataRes.ok) {
//     throw new Error('Failed to fetch metadata from URI');
//   }
//   return await metadataRes.json();
// };

export const getNFTMetadata = async (
  mintAddr: string,
  maxRetries: number
): Promise<DetailMetadata | null> => {
  let i = 0;
  while (true) {
    try {
      if (i > maxRetries) {
        toast.error('Nft metadata fetch error!');
        return null;
      }
      const mintAddress = new PublicKey(mintAddr);
      // METAPLEX;
      const nft: any = await METAPLEX.nfts().findByMint({ mintAddress });
      console.log('nft :>> ', nft);
      // const res = await fetch(
      //   `https://ipfs.io/ipfs/QmQLGGPvs7RaQ4s9AbJDcBXSXHPaKNoKgzAw7413jTWaMq`
      // );
      // const metadata = await fetchNFTMetadata(nft.uri);
      const detailData: DetailMetadata = {
        innerMetadata: {
          name: nft.json.name,
          symbol: nft.json.symbol,
          description: nft.json.description,
          image: nft.json.image
        },
        name: nft.name,
        symbol: nft.symbol,
        uri: nft.uri,
        creator: nft.creators.map((creator) => ({
          address: creator.address.toString(),
          share: creator.share,
          verified: creator.verified
        })),
        tokenStandard: nft.tokenStandard,
        collection: {
          key: nft.collection?.key.toString(),
          address: nft.collection?.address.toString(),
          verified: nft.collection?.verified
        },
        updateAuthority: nft.updateAuthorityAddress.toBase58(),
        mintAuthority: nft.mint.mintAuthorityAddress.toBase58(),
        freezeAuthority: nft.mint.freezeAuthorityAddress.toBase58(),
        mintAddress: mintAddr
      };

      return detailData;
    } catch (error) {
      i++;
      await sleep(2000);
      console.log(error);
    }
  }
};

export const sleep = async (ms: number) => {
  await new Promise((resolve) => setTimeout(resolve, ms));
};
