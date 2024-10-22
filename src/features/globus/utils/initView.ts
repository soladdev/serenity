import React from 'react';
import Graphic from '@arcgis/core/Graphic';
import ElevationLayer from '@arcgis/core/layers/ElevationLayer';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import TileLayer from '@arcgis/core/layers/TileLayer';
import Map from '@arcgis/core/Map';
import SceneView from '@arcgis/core/views/SceneView';
import {
  parseTokenNumber,
  toLat,
  toLong,
  toTokenNumber
} from '@features/globus/utils/methods';
import { logDevInfo } from '@global/utils/analytics';
import Polygon from '@arcgis/core/geometry/Polygon';
import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol';
import Point from '@arcgis/core/geometry/Point';
import PictureMarkerSymbol from '@arcgis/core/symbols/PictureMarkerSymbol';
import PictureFillSymbol from '@arcgis/core/symbols/PictureFillSymbol';
import ImageryLayer from '@arcgis/core/layers/ImageryLayer.js';
import { PointSymbol3D, ObjectSymbol3DLayer } from '@arcgis/core/symbols';

import SceneLayer from '@arcgis/core/layers/SceneLayer';
import LabelClass from '@arcgis/core/layers/support/LabelClass';
import LabelSymbol3D from '@arcgis/core/symbols/LabelSymbol3D';
import TextSymbol3DLayer from '@arcgis/core/symbols/TextSymbol3DLayer';

import pepe from '../../../images/pepe1.png';
// import pepe2 from '../../../images/char.obj';

import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

import Web3 from 'web3';
import { apiPosts } from '@root/api/apiPost';
const WKID = 104971;

const polylineSymbol = {
  type: 'simple-line',
  color: [0, 0, 0],
  width: 0.5
};

export const initView = async (
  tokenRef: React.MutableRefObject<string | null>,
  handleClaim: (tokens: number[], address: string, web3: Web3) => void,
  setCurToken: React.Dispatch<React.SetStateAction<string | null>>,
  setSelectedParcel: React.Dispatch<React.SetStateAction<string | null>>
): Promise<{
  tokenLayer: GraphicsLayer;
  hoverLayer: GraphicsLayer;
  graphicsLayer: GraphicsLayer;
  imageLayer1: GraphicsLayer;
  view: SceneView;
}> => {
  const tokenLayer = new GraphicsLayer();
  const hoverLayer = new GraphicsLayer();
  const gridLayer = new GraphicsLayer();
  const imageLayer1 = new GraphicsLayer();
  const graphicsLayer = new GraphicsLayer();

  if (localStorage.getItem('land_disabled')) {
    return {
      tokenLayer,
      hoverLayer,
      graphicsLayer,
      imageLayer1,
      view: new SceneView()
    };
  }

  try {
    const mintedNfts = await apiPosts.get('/nft/all');
    console.log('🚀 ~ mintedNfts:', mintedNfts.data);
    if (mintedNfts) {
      const nftDatas = mintedNfts.data;

      const mintedTokens = [];
      for (let i = 0; i < nftDatas.length; i++) {
        mintedTokens.push(nftDatas[i].position);
        const { x, y } = parseTokenNumber(nftDatas[i].position) ?? {};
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
          const markerSymbol = {
            type: 'simple-fill', // autocasts as new SimpleMarkerSymbol()
            color: [136, 96, 208],
            outline: {
              // autocasts as new SimpleLineSymbol()
              color: [37, 39, 77],
              width: 2
            }
          };
          const polygonGraphic = new Graphic({
            geometry: polygon,
            symbol: markerSymbol,
            attributes: {
              Name: 'Diagram Infos'
              // Description: buttonHTML
            }
          });
          tokenLayer.add(polygonGraphic);
        }
      }
    }
  } catch (error) {
    console.log(error);
  }

  const marsImagery = new TileLayer({
    // url: 'https://astro.arcgis.com/arcgis/rest/services/OnMars/MDIM/MapServer',
    url: 'https://services.arcgisonline.com/arcgis/rest/services/World_Terrain_Base/MapServer',
    // url: 'https://developers.arcgis.com/javascript/latest/sample-code/import-gltf/live/tent.glb',
    title: 'Imagery',
    copyright: 'USGS Astrogeology Science Center, NASA, JPL, Esri'
  });

  const marsElevation = new ElevationLayer({
    url: 'https://astro.arcgis.com/arcgis/rest/services/OnMars/MDEM200M/ImageServer',
    // url: 'https://sampleserver6.arcgisonline.com/arcgis/rest/services/OsoLandslide/OsoLandslide_After_3DTerrain/ImageServer',
    copyright:
      'NASA, ESA, HRSC, Goddard Space Flight Center, USGS Astrogeology Science Center, Esri'
  });

  const cratersLayer = new FeatureLayer({
    url: 'https://services.arcgis.com/P3ePLMYs2RVChkJx/arcgis/rest/services/Mars_Nomenclature_Mountains/FeatureServer',
    definitionExpression: "type = 'Crater, craters'",
    title: 'Craters',
    renderer: {
      // @ts-ignore
      type: 'simple',
      symbol: {
        type: 'polygon-3d',
        symbolLayers: [
          {
            type: 'fill',
            material: { color: [255, 255, 255, 0.1] },
            outline: {
              color: [0, 0, 0, 0.4],
              size: 2
            }
          }
        ]
      }
    },
    labelingInfo: [
      {
        labelPlacement: 'above-center',
        labelExpressionInfo: { expression: '$feature.NAME' },
        symbol: {
          type: 'label-3d',
          symbolLayers: [
            {
              // @ts-ignore
              type: 'text',
              material: {
                color: [255, 255, 255, 0.9]
              },
              halo: {
                size: 0.5,
                color: [0, 0, 0, 0.7]
              },
              font: {
                size: 8
              }
            }
          ],
          verticalOffset: {
            screenLength: 40,
            maxWorldLength: 500000,
            minWorldLength: 0
          },
          callout: {
            type: 'line',
            size: 0.5,
            color: [255, 255, 255, 0.9],
            border: {
              color: [0, 0, 0, 0.3]
            }
          }
        }
      }
    ]
  });

  for (let x = 0; x < 150; x++) {
    const long = toLong(x);
    const polyline = {
      type: 'polyline',
      paths: [
        [long, toLat(0)],
        [long, -toLat(0)]
      ],
      spatialReference: { wkid: WKID }
    };
    const polygonGraphic = new Graphic({
      geometry: polyline,
      symbol: polylineSymbol
    });
    gridLayer.add(polygonGraphic);
  }

  for (let y = 0; y <= 140; y++) {
    const lat = toLat(y);
    const polyline = {
      type: 'polyline',
      paths: [
        [toLong(0), lat],
        [-toLong(0), lat]
      ],
      spatialReference: { wkid: WKID }
    };
    const polygonGraphic = new Graphic({
      geometry: polyline,
      symbol: polylineSymbol
    });
    gridLayer.add(polygonGraphic);
  }

  const map = new Map({
    ground: { layers: [marsElevation] },
    layers: [marsImagery, gridLayer]
  });

  map.add(tokenLayer);
  map.add(hoverLayer);
  // map.add(cratersLayer);

  const view = new SceneView({
    map: map,
    container: 'viewDiv',
    // qualityProfile: 'high',
    spatialReference: { wkid: WKID },
    // spatialReference: null,
    camera: {
      position: {
        x: -51,
        y: -29.6,
        z: 6000000,
        spatialReference: { wkid: WKID }
      },
      heading: 350,
      tilt: 12.3
    },
    environment: {
      lighting: {
        directShadowsEnabled: false,
        // ambientOcclusionEnabled: false,
        cameraTrackingEnabled: false
      }
    }
  });

  // const loader = new FBXLoader();
  // loader.load('../../../images/plant.fbx', (fbx) => {
  //   const layer = new SceneLayer({
  //     elevationInfo: { mode: 'on-the-ground' },
  //   });
  //   view.map.add(layer);
  // });

  // view.map.add(loader);

  const sceneLayer = new SceneLayer({
    url: 'https://avaxguitars.com/guitarsmeta/0/char.obj',
    elevationInfo: { mode: 'on-the-ground' }
  });

  const graphicsLayer2 = new GraphicsLayer();

  const point = new Point({
    x: -51,
    y: -29.6,
    z: 4000000,
    spatialReference: view.spatialReference
    // spatialReference: new SpatialReference({ wkid: 3857 })
  });

  const symbol2 = new PointSymbol3D({
    symbolLayers: [
      new ObjectSymbol3DLayer({
        resource: {
          href: sceneLayer.url
        }
      })
    ]
  });

  const graphic2 = {
    geometry: point,
    symbol: symbol2,
    popupTemplate: {
      title: 'My 3D Object'
    }
  };

  graphicsLayer.add(new Graphic(graphic2));

  // map.add(graphicsLayer);

  // code for adding static images
  const imageUrl = pepe;
  const imageSymbol = new PictureMarkerSymbol({
    url: imageUrl,
    width: '150px',
    height: '150px'
  });

  const imagePoint = new Point({
    x: -51,
    y: -29.6,
    z: 4000000,
    spatialReference: view.spatialReference
  });

  const imageGraphic = new Graphic({
    geometry: imagePoint,
    symbol: imageSymbol
  });

  // view.graphics.add(imageGraphic);
  // floating pepe

  // code for adding color layer
  const polygon = new Polygon({
    rings: [
      [
        [-180, -90],
        [180, -90],
        [180, 90],
        [-180, 90],
        [-180, -90]
      ]
    ],
    spatialReference: view.spatialReference
  });

  const overlayColor = [0, 102, 153, 0.5]; // RGBA array (red, green, blue, alpha)
  const symbol = new SimpleFillSymbol({
    color: overlayColor,
    outline: {
      color: 'white',
      width: 10
    }
  });
  const graphic = new Graphic({
    geometry: polygon,
    symbol: symbol
  });
  // view.graphics.add(graphic);
  // code for adding color layer

  // @ts-ignore
  window.view = view;
  view.on('pointer-move', (evt) => {
    const point = view.toMap({ x: evt.x, y: evt.y }) ?? {};
    const { latitude, longitude } = point as any;
    const token = toTokenNumber(latitude, longitude);
    // setCurToken(token === null ? null : token.toString());
    // tokenRef.current = token === null ? null : token.toString();
  });

  view.on('click', (event) => {
    const point = view.toMap({ x: event.x, y: event.y }) ?? {};
    const { latitude, longitude } = point as any;
    const token = toTokenNumber(latitude, longitude);
    setCurToken(token === null ? null : token.toString());
    token != null && setSelectedParcel(token.toString());
    console.log('🚀 ~ view.on ~ token:', token);
  });

  logDevInfo('RENDERED VIEW');

  return {
    tokenLayer,
    graphicsLayer,
    imageLayer1,
    hoverLayer,
    view
  };
};
