import React from 'react';
import { useSelector } from 'react-redux';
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
import { addressSelector } from '@selectors/userStatsSelectors';
import Web3 from 'web3';
import Color from '@arcgis/core/Color';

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
  const address = useSelector(addressSelector);

  const mintNft = (num: number) => {
    console.log(num);
  };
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

        const buttonHTML = `<button onclick="mintNft('${1}')">Mint Nft</button>`;
        const _curToken = curToken;
        const polygonGraphic = new Graphic({
          geometry: polygon,
          symbol: markerSymbol,
          attributes: {
            Name: 'Diagram Infos',
            Description: buttonHTML
          },
          popupTemplate: {
            title: `Land Plot #${_curToken}`,
            // content: () => {
            //   console.log(100);
            //   return buttonHTML;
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
            // }
            // content: '{Description}'
            outFields: ['*'],
            // Set the fieldInfos at the PopupTemplate level so all the
            // popup elements have the desired field formatting.
            // fieldInfos: [
            //   {
            //     fieldName: 'B19049_001E',
            //     visible: false,
            //     label: 'Median Household Income',
            //     format: {
            //       places: 2,
            //       digitSeparator: true
            //     }
            //   },
            //   {
            //     fieldName: 'B19049_001M',
            //     label: 'Median Household Income - Margin of error',
            //     visible: false,
            //     format: {
            //       places: 2,
            //       digitSeparator: true
            //     }
            //   },
            //   {
            //     fieldName: 'B19049_002E',
            //     label: 'Householder under 25 years',
            //     visible: false,
            //     format: {
            //       digitSeparator: true
            //     }
            //   },
            //   {
            //     fieldName: 'B19049_003E',
            //     label: 'Householder 25 to 44 years',
            //     visible: false,
            //     format: {
            //       digitSeparator: true
            //     }
            //   },
            //   {
            //     fieldName: 'B19049_004E',
            //     label: 'Householder 45 to 64 years',
            //     visible: false,
            //     format: {
            //       digitSeparator: true
            //     }
            //   },
            //   {
            //     fieldName: 'B19049_005E',
            //     label: 'Householder 65 years and over',
            //     visible: false,
            //     format: {
            //       digitSeparator: true
            //     }
            //   },
            //   {
            //     fieldName: 'B19053_calc_pctSelfempE',
            //     label:
            //       'Percentage of households with any self employment-income'
            //   },
            //   {
            //     fieldName: 'B19053_002E',
            //     label: 'Households with any self employment-income',
            //     visible: false
            //   },
            //   {
            //     fieldName: 'B19053_003E',
            //     label: 'Households with no self employment-income',
            //     visible: false
            //   },
            //   {
            //     fieldName: 'ALAND',
            //     label: 'Land area (square meters)',
            //     format: {
            //       digitSeparator: true
            //     }
            //   }
            // ],
            // Set content elements in the order to display.
            // The first element displayed is fields.
            content: [
              {
                // Displays a table of fields configured in the fieldInfos.
                // If no fieldInfos is specifically set in the content,
                // it defaults to whatever may be set within the popupTemplate.
                type: 'fields' // Autocasts to FieldsContent
              },

              {
                // A descriptive text element. This element uses an attribute
                // from the feature layer which displays a
                // sentence giving the median household income of the area.
                // Text elements can only be set within the content and HTML formatting is supported.
                type: 'text', // Autocasts to TextContent
                text: 'The median household income in this area is estimated to be <b>${B19049_001E}</b> (±${B19049_001M}).'
              },

              {
                // A media element. This can be either an image or a chart.
                // You specify these within the mediaInfos. The following creates bar
                // and pie chart along with an image.
                // Similar to text elements, media can only be set within the content.
                type: 'media', // Autocasts to MediaContent
                title: 'Median income details for {Name}',
                mediaInfos: [
                  // Column chart that uses custom chart colors to represent specified fields.
                  {
                    title: '<b>Income by householder age</b>',
                    type: 'column-chart',
                    caption: 'Median household income by householder age.',
                    value: {
                      fields: [
                        'B19049_002E',
                        'B19049_003E',
                        'B19049_004E',
                        'B19049_005E'
                      ],
                      // Set the colors array to various shades of green since the chart represents income.
                      colors: [
                        new Color('#598c58'),
                        new Color('#dde8b2'),
                        new Color('#637349'),
                        new Color('#becc97')
                      ]
                    }
                  },
                  // Pie chart that uses the default chart colors to represent specified fields.
                  {
                    title: '<b>Self employment income</b>',
                    type: 'pie-chart',
                    caption:
                      'Households with or without self employment-income.',
                    value: {
                      fields: ['B19053_002E', 'B19053_003E']
                    }
                  },
                  // Image from the US Census website regarding the national social and economic well-being.
                  {
                    type: 'image',
                    caption:
                      "Image showing data measuring the nation's social and economic well-being.",
                    value: {
                      sourceURL:
                        'https://www.census.gov/library/visualizations/2023/comm/well-being/_jcr_content/root/responsivegrid/embeddableimage.coreimg.jpeg/1694484822013/measuring-social-economic-well-being.jpeg'
                    }
                  }
                ]
              }
            ]
          }
        });
        hoverLayer.current.add(polygonGraphic);
      }
    }
  }, [curToken, hoverLayer, allTokens, balance, myTokens, currency, address]);

  React.useEffect(() => {
    console.log('RENDERED MAP');
    tokensLayer.current?.removeAll();
    // STEP 1 - render a view as soon as possible
    if (view.current === null) {
      const {
        tokenLayer: _tl,
        hoverLayer: _hl,
        view: _view
      } = initView(tokenRef, handleClaim, setCurToken, setSelectedParcel);
      tokensLayer.current = _tl;
      hoverLayer.current = _hl;
      view.current = _view;
    }

    // STEP 2 - render my tokens as soon as we get them
    // STEP 3 - render all other tokens as soon we get them
    if (myTokens !== null && allTokens !== null) {
      const simpleFillSymbolOrange = simpleFillSymbol([227, 15, 15, 0.5]);
      const simpleFillSymbolGreen = new PolygonSymbol3D({
        symbolLayers: [
          {
            type: 'fill',
            material: { color: [139, 227, 79, 0.4] }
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
  }, [allTokens, myTokens, tokensLayer]);

  return (
    <PartedMarsMainWrapper>
      <PartedMarsViewWrapper id="viewDiv" height={height} />
    </PartedMarsMainWrapper>
  );
};
