import React, { createElement } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Graphic from '@arcgis/core/Graphic';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import PolygonSymbol3D from '@arcgis/core/symbols/PolygonSymbol3D';
import SceneView from '@arcgis/core/views/SceneView';
import { buildPopup } from '@features/globus/components/globePopup/popupNodeBuilder';
import {
  PartedMarsMainWrapper,
  PartedMarsViewWrapper,
  MintButton
} from '@features/globus/styles/partedMars.styles';
import { initView } from '@features/globus/utils/initView';
import {
  parseTokenNumber,
  simpleFillSymbol,
  toLat,
  toLong
} from '@features/globus/utils/methods';
import { NETWORK_DATA } from '@root/settings';
import {
  addressSelector,
  mintedTokensSelector
} from '@selectors/userStatsSelectors';
import Web3 from 'web3';
import Color from '@arcgis/core/Color';
import { toast } from 'react-toastify';
import useSolanaWeb3 from '@features/global/hooks/useSolanaweb3';
import { apiPosts } from '@root/api/apiPost';
import { NftData } from '@features/global/types';
import { useWallet } from '@solana/wallet-adapter-react';
import { setMintedTokens, setUserTokens } from '@redux/slices/userStatsSlice';

interface Props {
  allTokens: string[] | null;
  myTokens: string[] | null;
  height: string;
  handleClaim: (tokens: number[], address: string, web3: Web3) => void;
  balance: number;
  currency: string;
  web3?: React.MutableRefObject<Web3 | null>;
}

export const PartedMars = ({
  height,
  allTokens,
  myTokens,
  handleClaim,
  balance,
  currency
}: Props) => {
  const [curToken, setCurToken] = React.useState<string | null>(null);
  const [selectedParcel, setSelectedParcel] = React.useState<string | null>(
    null
  );
  const tokenRef = React.useRef<string | null>(null);
  const hoverLayer = React.useRef<GraphicsLayer>();
  const view = React.useRef<SceneView | null>(null);
  const tokensLayer = React.useRef<GraphicsLayer | null>(null);
  const [tokenName, setTokenName] = React.useState<string | null>(null);
  const [tokenSymbol, setTokenSymbol] = React.useState<string | null>(null);
  // const address = useSelector(addressSelector);
  const { mintNft } = useSolanaWeb3();
  const wallet = useWallet();
  const dispatch = useDispatch();
  const allMintedTokens = useSelector(mintedTokensSelector);

  const mint = async (num: string) => {
    const nftLink = await mintNft();
    if (nftLink == null) {
      toast.warn('Nft mint failed');
      return;
    }
    const nftData: NftData = {
      wallet: wallet.publicKey.toBase58(),
      mintAddress: nftLink.mintAddress,
      position: num
    };
    const result = await apiPosts.post('/nft/mint', nftData);
    if (result) {
      console.log('🚀 ~ mint ~ result:', result);
      toast(`Nft mint successed`);
      console.log(`https://solana.fm/tx/${nftLink.txId}?cluster=devnet-alpha`);
    }
  };

  React.useEffect(() => {
    if (!wallet.publicKey) {
      return;
    }
    const address = wallet.publicKey.toBase58();
    console.log('🚀 ~ React.useEffect ~ address:', address);

    const fetchData = async () => {
      const mintedNfts = await apiPosts.get('/nft/all');
      if (mintedNfts) {
        const nftDatas = mintedNfts.data;
        const tokens: string[] = [];
        const userTokens: string[] = [];
        for (let i = 0; i < nftDatas.length; i++) {
          tokens.push(nftDatas[i].position);
          if (nftDatas[i].wallet == address) {
            userTokens.push(nftDatas[i].position);
          }
        }
        dispatch(setMintedTokens(tokens));
        dispatch(setUserTokens(userTokens));
        console.log('🚀 ~ fetchData ~ tokens:', tokens);
        console.log('🚀 ~ fetchData ~ userTokens:', userTokens);
      }
    };
    fetchData();
  }, [wallet]);

  React.useEffect(() => {
    if (!hoverLayer.current) {
      return;
    }

    hoverLayer.current.removeAll();
    // if (myTokens === null || allTokens === null) {
    //   return;
    // }
    if (curToken !== null) {
      const { x, y } = parseTokenNumber(curToken) ?? {};
      if (x !== undefined && y !== undefined) {
        const latitudes: [number, number] = [toLat(y), toLat(y + 1)];
        const longitudes: [number, number] = [toLong(x), toLong(x + 1)];

        const polygon = {
          type: 'polygon',
          rings: [
            [longitudes[0], latitudes[0]],
            [longitudes[0], latitudes[1]],
            [longitudes[1], latitudes[1]],
            [longitudes[1], latitudes[0]]
          ],
          spatialReference: { wkid: 104971 }
        };

        const simpleFillSymbolHover = !allTokens?.includes(curToken)
          ? // ? simpleFillSymbol([33, 222, 33, 0.5]) // Green
            simpleFillSymbol([8, 194, 255, 1])
          : simpleFillSymbol([200, 0, 0, 0.6]); // Red
        const markerSymbol = {
          type: 'simple-fill', // autocasts as new SimpleMarkerSymbol()
          color: [8, 194, 255],
          outline: {
            // autocasts as new SimpleLineSymbol()
            color: [255, 255, 255],
            width: 2
          }
        };

        // const buttonHTML = `<button onclick="mintNft('${1}')">Mint Nft</button>`;
        const _curToken = curToken;
        let btn;
        const polygonGraphic = new Graphic({
          geometry: polygon,
          symbol: markerSymbol,
          attributes: {
            Name: 'Diagram Infos'
            // Description: buttonHTML
          },
          popupTemplate: {
            title: `Land Plot #${_curToken}`,
            // content: () => {
            //   console.log(100);
            //   return buttonHTML;
            // return buildPopup({
            //   longitudes,
            //   latitudes,
            //   token: +curToken,
            //   // occupied: allTokens.includes(`${curToken}`),
            //   occupied: false,
            //   balance,
            //   currency,
            //   claim,
            //   address
            // });
            // }
            // content: '{Description}'
            outFields: ['*'],
            content: [
              {
                type: 'custom',
                creator: (graphic) => {
                  // could also check if button already created
                  // and just reuse it
                  // const mainDiv = document.createElement("div");
                  // const nameSubDiv = document.createElement("div");
                  // const nameSpan = document.createElement("span");
                  // nameSpan.innerText = "Name: ";
                  // const nameInput = document.createElement("input");
                  // nameInput.addEventListener("change", (e) => )
                  btn = document.createElement('button');
                  btn.innerText = 'Mint Nft';
                  btn.style.border = '2px solid #3498db'; // Example border
                  btn.style.borderRadius = '5px'; // Rounded corners
                  btn.style.fontFamily = 'Arial, sans-serif'; // Font family
                  btn.style.fontSize = '16px'; // Font size
                  btn.style.color = '#ffffff'; // Text color
                  btn.style.backgroundColor = '#3498db'; // Background color
                  btn.style.cursor = 'pointer'; // Change cursor on hover
                  btn.style.padding = '10px 20px'; // Padding
                  btn.style.margin = 'auto';
                  btn.style.marginBottom = '5px';
                  btn.addEventListener('click', () => mint(curToken));
                  const btnWrapper = document.createElement('div');
                  btnWrapper.style.borderTop = '1px gray solid';
                  btnWrapper.style.borderBottom = '1px gray solid';
                  btnWrapper.style.display = 'flex';
                  btnWrapper.style.justifyContent = 'center';
                  btnWrapper.style.padding = '5px';
                  btnWrapper.style.paddingTop = '8px';
                  btnWrapper.append(btn);
                  return btnWrapper;
                }
              }
            ]
          }
        });
        hoverLayer.current.add(polygonGraphic);
      }
    }
  }, [curToken, hoverLayer, allTokens, balance, myTokens, currency]);

  React.useEffect(() => {
    console.log('RENDERED MAP');
    tokensLayer.current?.removeAll();
    // STEP 1 - render a view as soon as possible
    const fetchData = async () => {
      if (view.current === null) {
        const {
          tokenLayer: _tl,
          hoverLayer: _hl,
          view: _view
        } = await initView(
          tokenRef,
          handleClaim,
          setCurToken,
          setSelectedParcel
        );
        tokensLayer.current = _tl;
        hoverLayer.current = _hl;
        view.current = _view;
      }

      // STEP 2 - render my tokens as soon as we get them
      // STEP 3 - render all other tokens as soon we get them
      if (myTokens !== null && allTokens !== null) {
        const simpleFillSymbolOrange = simpleFillSymbol([103, 202, 223, 0.5]);
        const simpleFillSymbolGreen = new PolygonSymbol3D({
          symbolLayers: [
            {
              type: 'fill',
              material: { color: [136, 96, 208] }
            }
          ]
        });

        // first draw myTokens in green, then allTokens in orange
        for (const tokens of NETWORK_DATA.SOLDOUT
          ? [myTokens]
          : [myTokens, allTokens]) {
          for (const token of Array.from(tokens)) {
            const { x, y } = parseTokenNumber(token) ?? {};
            if (x !== undefined && y !== undefined && y >= 0 && y < 140) {
              const latitudes: [number, number] = [toLat(y), toLat(y + 1)];
              const longitudes: [number, number] = [toLong(x), toLong(x + 1)];

              const polygon = {
                type: 'polygon',
                rings: [
                  [longitudes[0], latitudes[0]],
                  [longitudes[0], latitudes[1]],
                  [longitudes[1], latitudes[1]],
                  [longitudes[1], latitudes[0]]
                ],
                spatialReference: { wkid: 104971 }
              };

              const polygonGraphic = new Graphic({
                geometry: polygon,
                symbol: myTokens.includes(token)
                  ? simpleFillSymbolGreen
                  : simpleFillSymbolOrange
                // popupTemplate: {
                //   title: `Token #1${y.toString().padStart(3, '0')}${x.toString().padStart(3, '0')}`,
                //   content: geoText(longitudes, latitudes),
                // },
              });
              tokensLayer.current?.add(polygonGraphic);
            }
          }
        }
      }
    };
    fetchData();
  }, [allTokens, myTokens, tokensLayer]);

  return (
    <PartedMarsMainWrapper>
      <PartedMarsViewWrapper id="viewDiv" height={height} />
    </PartedMarsMainWrapper>
  );
};
