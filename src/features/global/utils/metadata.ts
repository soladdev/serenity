import { Metaplex, toMetaplexFile } from '@metaplex-foundation/js';
import * as fs from 'fs';
import { DetailMetadata, NftMetadata } from '../types';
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

export const getNFTMetadata = async (
  mintAddr: string
): Promise<DetailMetadata | null> => {
  try {
    const mintAddress = new PublicKey(mintAddr);
    // METAPLEX;
    const nft: any = await METAPLEX.nfts().findByMint({ mintAddress });
    console.log('nft :>> ', nft);
    // const res = await fetch(
    //   `https://ipfs.io/ipfs/QmQLGGPvs7RaQ4s9AbJDcBXSXHPaKNoKgzAw7413jTWaMq`
    // );
    const metadata = await fetchNFTMetadata(nft.data.uri);
    const detailData: DetailMetadata = {
      innerMetadata: {
        name: metadata.json.name,
        symbol: metadata.json.symbol,
        description: metadata.json.description,
        image: metadata.json.image
      },
      name: metadata.name,
      symbol: metadata.symbol,
      uri: metadata.uri,
      creator: metadata.creators.map((creator) => ({
        address: creator.address.toString(),
        share: creator.share,
        verified: creator.verified
      })),
      tokenStandard: metadata.tokenStandard,
      collection: {
        key: metadata.collection.key.toString(),
        address: metadata.collection.key.address(),
        verified: metadata.collection.verified
      },
      updateAuthority: metadata.updateAuthorityAddress,
      mintAuthority: metadata.mint.mintAuthorityAddress,
      freezeAuthority: metadata.mint.freezeAuthorityAddress
    };

    return detailData;
  } catch (error) {
    console.log(error);
  }
};
