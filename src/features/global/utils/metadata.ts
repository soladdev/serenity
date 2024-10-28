import { Metaplex, toMetaplexFile } from '@metaplex-foundation/js';
import * as fs from 'fs';
import { NftMetadata } from '../types';
import { REACT_APP_RPC_URL_DEV } from '../constants';
import { Connection, PublicKey } from '@solana/web3.js';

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

const fetchNFTMetadata = async (uri: string): Promise<any> => {
  const metadataRes = await fetch(uri);
  if (!metadataRes.ok) {
    throw new Error('Failed to fetch metadata from URI');
  }
  return await metadataRes.json();
};

const getNFTMetadata = async (mintAddr: string) => {
  const mintAddress = new PublicKey(mintAddr);
  // METAPLEX;
  const nft: any = await METAPLEX.nfts().findByMint({ mintAddress });
  console.log('nft :>> ', nft);
  // const res = await fetch(
  //   `https://ipfs.io/ipfs/QmQLGGPvs7RaQ4s9AbJDcBXSXHPaKNoKgzAw7413jTWaMq`
  // );
  const metadata = await fetchNFTMetadata(nft.data.uri);
  console.log('metadata :>> ', metadata);
};
