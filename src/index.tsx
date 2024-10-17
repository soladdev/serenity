import React, { Fragment } from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import * as buffer from 'buffer';
(window as any).Buffer = buffer.Buffer;

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Music } from '@features/global/components/musics/Music';
import { store } from '@redux/store';
import GlobalStyle from '@root/features/global/styles/global.styles';
import { AppRouter } from '@root/router';
import mixpanel from 'mixpanel-browser';
import { SolWalletProvider } from './SolWalletProvider';
// import { SolWalletProvider } from './SolWalletProvider';

// Enabling the debug mode flag is useful during implementation,
// but it's recommended you remove it for production
const ROOT_ID = 'root';
mixpanel.init(process.env.REACT_APP_MIXPANEL_TOKEN ?? '', { debug: true });
mixpanel.track('App initialized');
const root = ReactDOM.createRoot(document.getElementById(ROOT_ID));

root.render(
  <Provider store={store}>
    <Fragment>
      <SolWalletProvider>
        <AppRouter />
      </SolWalletProvider>
      <GlobalStyle />
      <Music />
    </Fragment>
    ,
    <ToastContainer
      position="top-right"
      autoClose={3500}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      // pauseOnFocusLoss
      draggable
      // pauseOnHover
      theme="dark"
    />
  </Provider>
);
