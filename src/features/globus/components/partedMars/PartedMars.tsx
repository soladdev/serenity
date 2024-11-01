import React, { createElement, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Graphic from '@arcgis/core/Graphic';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import PolygonSymbol3D from '@arcgis/core/symbols/PolygonSymbol3D';
import SceneView from '@arcgis/core/views/SceneView';
import { buildPopup } from '@features/globus/components/globePopup/popupNodeBuilder';
import {
  PartedMarsMainWrapper,
  PartedMarsViewWrapper,
  MintButton,
  CloseIcon,
  ModalHeader,
  ModalHeaderDescription,
  ModalButtonGroup,
  ModalCancelButton,
  ModalMintButton,
  ModalMintingButton,
  ModalOverviewWrapper,
  ModalOverviewItem,
  ModalOverviewImageWrapper,
  ModalOverviewContentWrapper,
  ModalOverviewHeader,
  ModalOverviewSubItem,
  ModalSummaryWrapper
} from '@features/globus/styles/partedMars.styles';
import { initView } from '@features/globus/utils/initView';
import {
  parseTokenNumber,
  simpleFillSymbol,
  toLat,
  toLong
} from '@features/globus/utils/methods';
import { NETWORK_DATA } from '@root/settings';
import Web3 from 'web3';
import { toast } from 'react-toastify';
import useSolanaWeb3 from '@features/global/hooks/useSolanaweb3';
import { apiPosts } from '@root/api/apiPost';
import { DetailMetadata, NftData } from '@features/global/types';
import { useWallet } from '@solana/wallet-adapter-react';
import { getNFTMetadata } from '@features/global/utils/metadata';
import { setMintedTokens, setUserTokens } from '@redux/slices/userStatsSlice';
import 'react-responsive-modal/styles.css';
import { Modal } from 'react-responsive-modal';
import { FiX } from 'react-icons/fi';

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
  const [open, setOpen] = React.useState(false);
  const tokenRef = React.useRef<string | null>(null);
  const hoverLayer = React.useRef<GraphicsLayer>();
  const view = React.useRef<SceneView | null>(null);
  const tokensLayer = React.useRef<GraphicsLayer | null>(null);
  const [tokenName, setTokenName] = React.useState<string | null>(null);
  const [tokenSymbol, setTokenSymbol] = React.useState<string | null>(null);
  const [isMinting, setIsMinting] = React.useState<boolean>(false);
  const [isMinted, setIsMinted] = React.useState<boolean>(false);
  const [nftMetadata, setNftMetadata] = React.useState<DetailMetadata | null>(
    null
  );
  // const address = useSelector(addressSelector);
  const { mintNft } = useSolanaWeb3();
  const onOpenModal = () => setOpen(true);
  const onCloseModal = () => setOpen(false);

  const wallet = useWallet();
  const dispatch = useDispatch();

  const mint = async (num: string) => {
    if (!wallet.connected) {
      toast.error('Wallet is not connected');
      return;
    }
    setIsMinting(true);
    const nftLink = await mintNft();
    console.log('🚀 ~ mint ~ nftLink:', nftLink);
    if (nftLink == null) {
      toast.warn('Nft mint failed');
      return;
    }
    const nftData: NftData = {
      wallet: wallet.publicKey.toBase58(),
      mintAddress: nftLink.mintAddress,
      position: num
    };
    const metadata = await getNFTMetadata(nftLink.mintAddress, 3);
    console.log('🚀 ~ mint ~ metadata:', metadata);
    const result = await apiPosts.post('/nft/mint', {
      ...nftData,
      ...metadata
    });
    if (result) {
      console.log('🚀 ~ mint ~ result:', result);
      dispatch(setMintedTokens(num));
      dispatch(setUserTokens(num));
      toast(`Nft mint successed`);
      console.log(`https://solana.fm/tx/${nftLink.txId}?cluster=devnet-alpha`);
      setIsMinting(false);
    }
  };

  React.useEffect(() => {
    if (!hoverLayer.current) {
      return;
    }

    hoverLayer.current.removeAll();
    // console.log("🚀 ~ React.useEffect ~ allTokens:", allTokens)
    if (allTokens === null) {
      return;
    }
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
        if (!allTokens.includes(curToken)) {
          const polygonGraphic = new Graphic({
            geometry: polygon,
            symbol: simpleFillSymbolHover,
            attributes: {
              Name: 'Diagram Infos'
              // Description: buttonHTML
            }
            // popupTemplate: {
            //   title: `Land Plot #${_curToken}`,
            //   // content: () => {
            //   //   console.log(100);
            //   //   return buttonHTML;
            //   // return buildPopup({
            //   //   longitudes,
            //   //   latitudes,
            //   //   token: +curToken,
            //   //   // occupied: allTokens.includes(`${curToken}`),
            //   //   occupied: false,
            //   //   balance,
            //   //   currency,
            //   //   claim,
            //   //   address
            //   // });
            //   // }
            //   // content: '{Description}'
            //   outFields: ['*'],
            //   content: [
            //     {
            //       type: 'custom',
            //       creator: (graphic) => {
            //         // could also check if button already created
            //         // and just reuse it
            //         // const mainDiv = document.createElement("div");
            //         // const nameSubDiv = document.createElement("div");
            //         // const nameSpan = document.createElement("span");
            //         // nameSpan.innerText = "Name: ";
            //         // const nameInput = document.createElement("input");
            //         // nameInput.addEventListener("change", (e) => )
            //         btn = document.createElement('button');
            //         btn.innerText = !isMinting ? 'Mint Nft' : 'Minting...';
            //         btn.style.border = '2px solid #3498db'; // Example border
            //         btn.style.borderRadius = '5px'; // Rounded corners
            //         btn.style.fontFamily = 'Arial, sans-serif'; // Font family
            //         btn.style.fontSize = '16px'; // Font size
            //         btn.style.color = '#ffffff'; // Text color
            //         btn.style.backgroundColor = '#3498db'; // Background color
            //         btn.style.cursor = 'pointer'; // Change cursor on hover
            //         btn.style.padding = '10px 20px'; // Padding
            //         btn.style.margin = 'auto';
            //         btn.style.marginBottom = '5px';
            //         isMinting && (btn.disabled = true);
            //         btn.addEventListener('click', () => mint(curToken));
            //         const btnWrapper = document.createElement('div');
            //         btnWrapper.style.borderTop = '1px gray solid';
            //         btnWrapper.style.borderBottom = '1px gray solid';
            //         btnWrapper.style.display = 'flex';
            //         btnWrapper.style.justifyContent = 'center';
            //         btnWrapper.style.padding = '5px';
            //         btnWrapper.style.paddingTop = '8px';
            //         btnWrapper.append(btn);
            //         return btnWrapper;
            //       }
            //     }
            //   ]
            // }
          });
          hoverLayer.current.add(polygonGraphic);
        }
      }
    }
  }, [curToken, hoverLayer, allTokens, balance, myTokens, currency, isMinting]);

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
          onOpenModal,
          setSelectedParcel
        );
        tokensLayer.current = _tl;
        hoverLayer.current = _hl;
        view.current = _view;
      }

      // STEP 2 - render my tokens as soon as we get them
      // STEP 3 - render all other tokens as soon we get them
      // if (myTokens !== null && allTokens !== null) {
      if (allTokens !== null) {
        const simpleFillSymbolBlue = simpleFillSymbol([3, 70, 250, 1]);
        const simpleFillSymbolGreen = new PolygonSymbol3D({
          symbolLayers: [
            {
              type: 'fill',
              material: { color: [97, 137, 47] }
            }
          ]
        });

        if (myTokens == null) myTokens = [];
        // first draw myTokens in green, then allTokens in orange
        for (const tokens of NETWORK_DATA.SOLDOUT
          ? [myTokens]
          : [myTokens, allTokens]) {
          console.log('NETWORK_DATA.SOLDOUT: ', NETWORK_DATA.SOLDOUT);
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
                  : simpleFillSymbolBlue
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

  useEffect(() => {
    const fetchData = async () => {
      if (allTokens.includes(curToken)) {
        setIsMinted(true);
        const nftData: any = await apiPosts.post('/nft/metadata', {
          position: curToken
        });
        console.log('🚀 ~ fetchData ~ nftData:', nftData);
        const detailMetadata: DetailMetadata = {
          innerMetadata: nftData.data.innerMetadata,
          name: nftData.data.name,
          symbol: nftData.data.symbol,
          uri: nftData.data.uri,
          creator: nftData.data.creator,
          tokenStandard: nftData.data.tokenStandard,
          collection: nftData.data.nftCollection,
          updateAuthority: nftData.data.updateAuthority,
          mintAuthority: nftData.data.mintAuthority,
          freezeAuthority: nftData.data.freezeAuthority,
          mintAddress: nftData.data.mintAddress,
          owner: nftData.data.wallet
        };
        console.log('🚀 ~ fetchData ~ detailMetadata:', detailMetadata);
        setNftMetadata(detailMetadata);
      } else {
        setIsMinted(false);
      }
    };

    fetchData();
  }, [curToken]);

  return (
    <PartedMarsMainWrapper>
      <PartedMarsViewWrapper id="viewDiv" height={height} />
      <Modal
        open={open}
        onClose={onCloseModal}
        styles={{
          overlay: {
            background: '#171923C8' // Customize background color and opacity
          },
          modal: {
            padding: '2rem', // Set custom padding
            background: '#1A202C',
            border: '1px #718096',
            borderRadius: '12px',
            width: isMinted ? '600px' : '400px'
          }
        }}
        closeIcon={
          <CloseIcon>
            <FiX size={16} />
          </CloseIcon>
        }
        center
      >
        {isMinted ? (
          <div>
            <ModalHeader>
              Nft Information
              <span
                style={{
                  fontSize: '12px',
                  color: '#4A5568',
                  paddingLeft: '15px'
                }}
              >
                {' '}
                Pos: {curToken}
              </span>
            </ModalHeader>
            {nftMetadata && (
              <div>
                <ModalOverviewWrapper>
                  <ModalOverviewHeader>NFT Overview</ModalOverviewHeader>
                  <ModalOverviewImageWrapper>
                    <img
                      src={nftMetadata.innerMetadata.image}
                      alt="Logo"
                      style={{ width: '100%', borderRadius: '10px' }}
                    />
                  </ModalOverviewImageWrapper>
                  <ModalOverviewContentWrapper>
                    <ModalOverviewItem>
                      <ModalOverviewSubItem>Name:</ModalOverviewSubItem>
                      <ModalOverviewSubItem>
                        {nftMetadata.name}
                      </ModalOverviewSubItem>
                    </ModalOverviewItem>
                    <ModalOverviewItem>
                      <ModalOverviewSubItem>Symbol:</ModalOverviewSubItem>
                      <ModalOverviewSubItem>
                        {nftMetadata.symbol}
                      </ModalOverviewSubItem>
                    </ModalOverviewItem>
                    <ModalOverviewItem>
                      <ModalOverviewSubItem>
                        Token Standard:
                      </ModalOverviewSubItem>
                      <ModalOverviewSubItem>
                        {nftMetadata.tokenStandard == 0
                          ? 'Master Edition'
                          : 'Edition'}
                      </ModalOverviewSubItem>
                    </ModalOverviewItem>
                  </ModalOverviewContentWrapper>
                </ModalOverviewWrapper>
                <ModalOverviewHeader>Profile Summary</ModalOverviewHeader>
                <ModalSummaryWrapper>
                  <ModalOverviewItem>
                    <ModalOverviewSubItem>Mint Address:</ModalOverviewSubItem>
                    <ModalOverviewSubItem>
                      {nftMetadata.mintAddress}
                    </ModalOverviewSubItem>
                  </ModalOverviewItem>
                  <ModalOverviewItem>
                    <ModalOverviewSubItem>Owner:</ModalOverviewSubItem>
                    <ModalOverviewSubItem>
                      {nftMetadata.owner}
                    </ModalOverviewSubItem>
                  </ModalOverviewItem>
                  <ModalOverviewItem>
                    <ModalOverviewSubItem>Mint Authority:</ModalOverviewSubItem>
                    <ModalOverviewSubItem>
                      {nftMetadata.mintAuthority}
                    </ModalOverviewSubItem>
                  </ModalOverviewItem>
                  <ModalOverviewItem>
                    <ModalOverviewSubItem>
                      Update Authority:
                    </ModalOverviewSubItem>
                    <ModalOverviewSubItem>
                      {nftMetadata.updateAuthority}
                    </ModalOverviewSubItem>
                  </ModalOverviewItem>
                  <ModalOverviewItem>
                    <ModalOverviewSubItem>
                      Freeze Authority:
                    </ModalOverviewSubItem>
                    <ModalOverviewSubItem>
                      {nftMetadata.freezeAuthority}
                    </ModalOverviewSubItem>
                  </ModalOverviewItem>
                </ModalSummaryWrapper>
              </div>
            )}
          </div>
        ) : (
          <div>
            <ModalHeader>
              Nft mint
              <span
                style={{
                  fontSize: '12px',
                  color: '#4A5568',
                  paddingLeft: '15px'
                }}
              >
                {' '}
                Pos: {curToken}
              </span>
            </ModalHeader>

            <div>
              <ModalHeaderDescription>
                Do you want to mint nft?
              </ModalHeaderDescription>
            </div>

            <ModalButtonGroup>
              <ModalCancelButton onClick={onCloseModal}>
                Cancel
              </ModalCancelButton>
              {isMinting ? (
                <ModalMintingButton disabled>Minting...</ModalMintingButton>
              ) : (
                <ModalMintButton onClick={() => mint(curToken)}>
                  Mint
                </ModalMintButton>
              )}
            </ModalButtonGroup>
          </div>
        )}
      </Modal>
    </PartedMarsMainWrapper>
  );
};
