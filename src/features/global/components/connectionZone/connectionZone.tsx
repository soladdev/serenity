import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import useMediaQuery from '@features/global/hooks/useMediaQuery';
import {
  copyTextToClipboard,
  formatWallet
} from '@features/globus/utils/methods';
import Button from '@global/components/button';
import {
  BlockButton,
  MainAppContainer,
  MarsNavConnectedModal,
  MarsNavConnectedModalLink,
  MarsNavConnectedModalTitle,
  MarsNavConnectedWallet,
  MarsNavPanelItemFlexed,
  MobileTableBlock,
  MobileTableBlockBalance,
  MobileTableText,
  MobileTableWalletBlock,
  MobileTableWrapperWallet,
  NewHeaderAddressText,
  NewHeaderInfoWrapper,
  NewHeaderStatInnerWrapper,
  NewHeaderStatWrapper,
  WalletButtonGroup
} from '@global/styles/app.styles';
import MarsIconImg from '@images/photo/connection-zone-icons/MarsIcon.png';
import OneIconImg from '@images/photo/connection-zone-icons/OneIcon.png';
import PolygonIconImg from '@images/photo/connection-zone-icons/PolygonIcon.png';
import { Copy } from '@root/images/icons/Copy';
import { ImageIconWrapper } from '@root/images/icons/imageIconWrapper';
import { WalletIcon } from '@root/images/icons/WalletIcon';
import { NETWORK_DATA } from '@root/settings';
import { CURRENT_CHAIN } from '@root/settings/chains';
import { isConnectionPopupSelector } from '@selectors/appPartsSelectors';
import {
  isInitializedSelector,
  providerSelector
} from '@selectors/commonAppSelectors';
import {
  clnyBalanceSelector,
  userBalanceSelector
} from '@selectors/userStatsSelectors';
import { toggleConnectionPopup } from '@slices/appPartsSlice';
import mixpanel from 'mixpanel-browser';
import { useWalletHook } from '@root/contexts';
import {
  WalletModalProvider,
  WalletDisconnectButton,
  WalletMultiButton
} from '@solana/wallet-adapter-react-ui';
export const ConnectionZone = ({
  address,
  onConnect
}: {
  address: string;
  onConnect: () => void;
}) => {
  const { wallet } = useWalletHook();
  const dispatch = useDispatch();
  const popupRef = useRef<HTMLDivElement>(null);
  const balance = useSelector(userBalanceSelector);
  const clnyBalance = useSelector(clnyBalanceSelector);
  const showConnectionPopup = useSelector(isConnectionPopupSelector);
  const provider = useSelector(providerSelector);
  const isInitialized = useSelector(isInitializedSelector);
  const isTableMobile = useMediaQuery(`(min-width: 630px)`);
  const [contentSpace, setContentSpace] = useState<string>('space-between');

  useEffect(() => {
    const handleMouseClick = (event: any) => {
      let flagConnection = false;
      for (let value of event.composedPath()) {
        if ('headerInfo' === value.id || 'connectionInfo' === value.id) {
          flagConnection = !flagConnection;
        }
      }
      if (!flagConnection) {
        dispatch(toggleConnectionPopup(false));
      }
    };

    document.addEventListener('click', handleMouseClick);

    return () => {
      document.removeEventListener('click', handleMouseClick);
    };
  }, [showConnectionPopup]);

  const normalizeBalance = useMemo(() => {
    if (balance === -1) {
      return '---';
    } else if (+balance.toFixed(2) > 1000) {
      return `${+balance.toFixed(2)}k`;
    } else {
      setContentSpace('space-around');
      return +balance.toFixed(2);
    }
  }, [balance]);

  const normalizeClnyBalance = useMemo(() => {
    if (clnyBalance === -1) {
      return '---';
    } else if (+clnyBalance.toFixed(2) > 1000) {
      if (+clnyBalance.toFixed(2) > 1000000) {
        return `${+clnyBalance.toFixed(2)}kk`;
      }
      return `${+clnyBalance.toFixed(2)}k`;
    } else {
      setContentSpace('space-around');
      return +clnyBalance.toFixed(2);
    }
  }, [clnyBalance]);

  if (!provider && !isInitialized) {
    return (
      <div>
        <WalletButtonGroup>
          <WalletMultiButton />
          <WalletDisconnectButton>
            <svg
              fill="#66a7f4"
              height="20px"
              width="20px"
              version="1.1"
              id="Layer_1"
              xmlns="http://www.w3.org/2000/svg"
              xmlnsXlink="http://www.w3.org/1999/xlink"
              viewBox="0 0 512 512"
              xmlSpace="preserve"
              transform="matrix(1, 0, 0, -1, 0, 0)"
            >
              <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
              <g
                id="SVGRepo_tracerCarrier"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></g>
              <g id="SVGRepo_iconCarrier">
                {' '}
                <g>
                  {' '}
                  <g>
                    {' '}
                    <path d="M256.004,0c-10.876,0-19.694,8.818-19.694,19.694v137.858c0,10.876,8.816,19.694,19.694,19.694 c10.876,0,19.694-8.818,19.694-19.694V19.694C275.698,8.818,266.88,0,256.004,0z"></path>{' '}
                  </g>{' '}
                </g>{' '}
                <g>
                  {' '}
                  <g>
                    {' '}
                    <path d="M445.806,153.344c-25.441-37.223-60.761-65.947-102.141-83.071c-6.076-2.514-13.027-1.829-18.495,1.825 c-5.467,3.655-8.77,9.797-8.77,16.374v41.319c0,7.309,4.069,14.018,10.536,17.424c50.603,26.654,82.049,78.514,82.049,135.341 c0,84.132-68.522,152.578-152.753,152.578c-84.386,0-153.037-68.446-153.037-152.578c0-55.718,30.488-107.092,79.597-134.074 c6.298-3.46,10.192-10.075,10.192-17.26V89.579c0-6.624-3.31-12.804-8.841-16.447c-5.531-3.643-12.516-4.263-18.6-1.645 C80.912,107.869,26.234,190.718,26.234,282.555C26.234,409.071,129.248,512,255.866,512c126.766,0,229.9-102.929,229.9-229.445 C485.766,236.274,471.949,191.594,445.806,153.344z"></path>{' '}
                  </g>{' '}
                </g>{' '}
              </g>
            </svg>
          </WalletDisconnectButton>
        </WalletButtonGroup>
        {/* <Button
          text="Connect wallet"
          variant="common"
          onClick={() => onConnect()}
          /> */}
      </div>
    );
  }

  if (Boolean(provider) && !isInitialized) {
    return <>Loading...</>;
  }

  return (
    <MainAppContainer>
      {isTableMobile ? (
        <NewHeaderInfoWrapper
          id={'headerInfo'}
          onClick={() => {
            mixpanel.track('Wallet details clicked', {
              address
            });
            dispatch(toggleConnectionPopup(!showConnectionPopup));
          }}
        >
          <NewHeaderStatWrapper>
            <ImageIconWrapper src={MarsIconImg} dimension="14px" />
            {clnyBalance === -1
              ? '---'
              : +clnyBalance.toFixed(2) + ' ' + NETWORK_DATA.TOKEN_NAME}
          </NewHeaderStatWrapper>
          <NewHeaderStatWrapper>
            <ImageIconWrapper
              src={
                CURRENT_CHAIN.ticker === 'MATIC' ? PolygonIconImg : OneIconImg
              }
              dimension="14px"
            />
            {balance === -1 ? '---' : +balance.toFixed(1)}{' '}
            {CURRENT_CHAIN.ticker}
          </NewHeaderStatWrapper>
          <NewHeaderStatWrapper>
            <NewHeaderStatInnerWrapper>
              <WalletIcon />
              <NewHeaderAddressText>
                {formatWallet(address)}
              </NewHeaderAddressText>
            </NewHeaderStatInnerWrapper>
          </NewHeaderStatWrapper>
        </NewHeaderInfoWrapper>
      ) : (
        <MobileTableWrapperWallet
          content={contentSpace}
          id={'headerInfo'}
          onClick={() => {
            mixpanel.track('Wallet details clicked', {
              address
            });
            dispatch(toggleConnectionPopup(!showConnectionPopup));
          }}
        >
          <MobileTableBlockBalance>
            <MobileTableBlock>
              <ImageIconWrapper src={MarsIconImg} dimension="14px" />
              <MobileTableText>{normalizeClnyBalance}</MobileTableText>
            </MobileTableBlock>
            <MobileTableBlock>
              <ImageIconWrapper
                src={
                  CURRENT_CHAIN.ticker === 'MATIC' ? PolygonIconImg : OneIconImg
                }
                dimension="14px"
              />
              <MobileTableText>{normalizeBalance}</MobileTableText>
            </MobileTableBlock>
          </MobileTableBlockBalance>
          <MobileTableWalletBlock>
            <WalletIcon />
          </MobileTableWalletBlock>
        </MobileTableWrapperWallet>
      )}

      {showConnectionPopup && (
        <MarsNavConnectedModal ref={popupRef} id={'connectionInfo'}>
          <div>
            <MarsNavConnectedModalTitle>Account</MarsNavConnectedModalTitle>
            <div>
              <MarsNavConnectedWallet>
                <a
                  href="/"
                  onClick={(event) => {
                    event.preventDefault();
                    copyTextToClipboard(address)
                      .then(() => {
                        // addToast('Address has been copied to clipboard', {
                        //   appearance: 'success'
                        // });
                      })
                      .catch((error) => {
                        console.error(error);
                        // addToast('Copying to clipboard has failed', {
                        //   appearance: 'error'
                        // });
                      });
                  }}
                >
                  {address} <Copy />
                </a>
              </MarsNavConnectedWallet>
            </div>
          </div>
          <BlockButton>
            <MarsNavConnectedModalLink href="/" onClick={disconnect}>
              Disconnect
            </MarsNavConnectedModalLink>
            <MarsNavPanelItemFlexed>
              <a
                href={`${CURRENT_CHAIN.explorer}/address/${address}`}
                target="_blank"
                rel="noreferrer"
              >
                Explorer
              </a>
            </MarsNavPanelItemFlexed>
          </BlockButton>
        </MarsNavConnectedModal>
      )}
    </MainAppContainer>
  );
};
