import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { OpenGlobus } from '@features/globus/components/openGlobus/OpenGlobus';
import { PartedMars } from '@features/globus/components/partedMars/PartedMars';
import { LandsSidebar } from '@features/lands/components/landsSidebar';
import { useBalance } from '@global/hooks/useBalance';
import { NETWORK_DATA } from '@root/settings';
import { CURRENT_CHAIN } from '@root/settings/chains';
import mixpanel from 'mixpanel-browser';

function MapPage() {
  const [search] = useSearchParams();
  const { tokens, allMintedTokens, claimToken, userBalance } = useBalance();
  // const { allMintedTokens, claimToken, userBalance } = useBalance();
  // const { claimToken, userBalance } = useBalance();
  // const tokens = ['12322', '23432', '51614', '2342', '32423'];
  // const allMintedTokens = ['12312', '43245', '23425', '2356', '12314', '6377'];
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
