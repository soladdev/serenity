import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { OpenGlobus } from '@features/globus/components/openGlobus/OpenGlobus';
import { PartedMars } from '@features/globus/components/partedMars/PartedMars';
import { LandsSidebar } from '@features/lands/components/landsSidebar';
import { useBalance } from '@global/hooks/useBalance';
import { NETWORK_DATA } from '@root/settings';
import { CURRENT_CHAIN } from '@root/settings/chains';
import mixpanel from 'mixpanel-browser';
import { useWallet } from '@solana/wallet-adapter-react';
import { apiPosts } from '@root/api/apiPost';
import { setMintedTokens, setUserTokens } from '@redux/slices/userStatsSlice';
import { useDispatch } from 'react-redux';

function MapPage() {
  const [search] = useSearchParams();
  const { tokens, allMintedTokens, claimToken, userBalance } = useBalance();
  // const { allMintedTokens, claimToken, userBalance } = useBalance();
  // const { claimToken, userBalance } = useBalance();
  // const tokens = ['12322', '23432', '51614', '2342', '32423'];
  // const allMintedTokens = ['12312', '43245', '23425', '2356', '12314', '6377'];
  const wallet = useWallet();
  const dispatch = useDispatch();

  useEffect(() => {
    mixpanel.track('Page visited', { pageName: 'Globe Page' });
    const pixel = search.get('pixel');
    const utmSource = search.get('utm_source');
    if (pixel) {
      localStorage.setItem('fb-pixel', pixel);
    }
    if (utmSource) {
      localStorage.setItem('utm_source', utmSource);
    }
  }, []);

  useEffect(() => {
    if (!wallet.publicKey) {
      const fetchAllNft = async () => {
        const mintedNfts = await apiPosts.get('/nft/all');
        if (mintedNfts) {
          const nftDatas = mintedNfts.data;
          const tokens: string[] = nftDatas.map((nft) => nft.position);
          dispatch(setMintedTokens(tokens));
        }
      };
      fetchAllNft();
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
      }
    };
    fetchData();
  }, [wallet]);

  return (
    <div className="wrapper">
      {/* <LandsSidebar /> */}
      {NETWORK_DATA.GLOBE === 'arcgis' && (
        <>
          <PartedMars
            allTokens={allMintedTokens}
            myTokens={tokens}
            height="100vh"
            handleClaim={claimToken}
            balance={userBalance}
            currency={CURRENT_CHAIN.ticker}
          />
        </>
      )}
      {NETWORK_DATA.GLOBE === 'openglobus' && (
        <>
          <OpenGlobus
            allTokens={allMintedTokens}
            myTokens={tokens}
            height="100vh"
            balance={userBalance}
            currency={CURRENT_CHAIN.ticker}
          />
        </>
      )}
    </div>
  );
}

export default MapPage;
// function dispatch(arg0: any) {
//   throw new Error('Function not implemented.');
// }
