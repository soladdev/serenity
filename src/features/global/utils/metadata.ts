import { Metaplex, toMetaplexFile } from '@metaplex-foundation/js';
import * as fs from 'fs';
import { NftMetadata } from '../types';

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
